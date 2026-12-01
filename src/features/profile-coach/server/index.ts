import 'server-only';

import { type NextRequest } from 'next/server';

import { requireViewer } from '@/entities/viewer/server';
import { rateLimit, RateLimitError } from '@/shared/ai';
import { rateLimited, unauthorized } from '@/shared/lib/http';

import type { ProfileCoachEvent } from '../model/schemas';
import { PROMPTS_VERSION } from './prompts';
import { profileCoachLoop } from './loop';
import { getSwipesSummaryTool } from './tools/getSwipesSummary';
import { getMyProfileTool } from './tools/getMyProfile';

export { applyCoachSuggestion } from './applyCoachSuggestion';

const SSE_HEADERS = {
  'Content-Type': 'text/event-stream',
  'Cache-Control': 'no-cache',
  Connection: 'keep-alive',
};

export async function profileCoachPOST(_req: NextRequest): Promise<Response> {
  let viewer;
  try {
    viewer = await requireViewer();
  } catch {
    return unauthorized();
  }

  try {
    await rateLimit(viewer.id, 'default');
  } catch (e) {
    if (e instanceof RateLimitError) return rateLimited();
    throw e;
  }

  const viewerId = viewer.id;
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ProfileCoachEvent) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      try {
        send({
          type: 'step',
          subagent: 'loader',
          label: 'Loading your profile and swipe history…',
        });

        const [profile, swipes] = await Promise.all([
          getMyProfileTool(viewerId),
          getSwipesSummaryTool(viewerId),
        ]);

        if (!profile) {
          send({ type: 'error', message: 'Profile not found' });
          return;
        }

        const suggestions = await profileCoachLoop({ viewerId, profile, swipes }, send);
        send({ type: 'final', suggestions });
      } catch (err) {
        const isUnimplemented = err instanceof Error && err.message.startsWith('TODO');
        if (isUnimplemented)
          console.info(`profile-coach loop not implemented (${PROMPTS_VERSION})`);
        const message = isUnimplemented
          ? 'Profile coaching is coming soon'
          : 'An unexpected error occurred';
        send({ type: 'error', message });
        console.error('profile-coach failed:', err);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, { headers: SSE_HEADERS });
}
