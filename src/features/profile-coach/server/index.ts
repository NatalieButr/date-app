import 'server-only';

import { requireViewer } from '@/entities/viewer/server';
import { rateLimit, RateLimitError } from '@/shared/ai';
import { rateLimited, unauthorized } from '@/shared/lib/http';
import { createSseStream, SSE_HEADERS } from '@/shared/lib/sse/createSseStream';

import type { ProfileCoachEvent } from '../model/schemas';
import { PROMPTS_VERSION } from './prompts';
import { profileCoachLoop } from './loop';
import { getSwipesSummaryTool } from './tools/getSwipesSummary';
import { getMyProfileTool } from './tools/getMyProfile';

export { applyCoachSuggestion } from './applyCoachSuggestion';

export async function profileCoachPOST(): Promise<Response> {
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
  const stream = createSseStream<ProfileCoachEvent>(
    async (send) => {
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
    },
    (err): ProfileCoachEvent => {
      const isUnimplemented = err instanceof Error && err.message.startsWith('TODO');
      if (isUnimplemented) console.info(`profile-coach loop not implemented (${PROMPTS_VERSION})`);
      console.error('profile-coach failed:', err);
      return {
        type: 'error',
        message: isUnimplemented
          ? 'Profile coaching is coming soon'
          : 'An unexpected error occurred',
      };
    },
  );

  return new Response(stream, { headers: SSE_HEADERS });
}
