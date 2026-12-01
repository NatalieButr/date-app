import 'server-only';

import { type NextRequest, NextResponse } from 'next/server';

import { requireViewer } from '@/entities/viewer/server';
import { createSupabaseServerClient } from '@/shared/api/supabase/server';
import { badRequest, rateLimited, unauthorized } from '@/shared/lib/http';

import { SwipeRequestSchema, type SwipeResponse } from '../model/schemas';
import { rateLimit, RateLimitError } from '@/shared/ai';

export async function handleSwipe(
  targetId: string,
  direction: 'like' | 'dislike',
): Promise<SwipeResponse> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc('record_swipe', {
    target: targetId,
    dir: direction,
  });

  if (error) throw new Error(`record_swipe failed: ${error.message}`);

  const row = data?.[0];
  if (!row) throw new Error('record_swipe returned no rows');

  return {
    matched: row.matched,
    matchId: row.match_id ?? undefined,
  };
}

export async function POST(req: NextRequest) {

  let viewer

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

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return badRequest('invalid_json', 'Request body must be valid JSON');
  }

  const parsed = SwipeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return badRequest('validation_error', parsed.error.issues[0]?.message ?? 'Invalid request');
  }

  const { targetId, direction } = parsed.data;

  try {
    const result = await handleSwipe(targetId, direction);
    return NextResponse.json(result);
  } catch (err) {
    console.error('swipe failed:', err);
    
    return NextResponse.json(
      { error: { code: 'swipe_failed', message: 'Swipe error' } },
      { status: 500 },
    );
  }
}
