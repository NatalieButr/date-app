import 'server-only';

import { z } from 'zod';

import { createSupabaseAdminClient } from '@/shared/api/supabase/admin';

import { RateLimitError } from './errors';

interface BucketConfig {
  limit: number;
  windowMs: number;
}

const BUCKET_CONFIGS: Record<string, BucketConfig> = {
  default: { limit: 30, windowMs: 60_000 },
  wingman: { limit: 100, windowMs: 86_400_000 },
};

const HitRowSchema = z.object({ allowed: z.boolean(), retry_after_ms: z.number() });

/**
 * Shared fixed-window limiter backed by the `rate_limits` table (RPC `rate_limit_hit`, SPEC §6).
 * Fails closed: if the DB call fails, the error propagates (HTTP 500) instead of letting the
 * request through, so a DB outage cannot turn into unbounded Claude spend.
 */
export async function rateLimit(userId: string, bucket: string): Promise<void> {
  const config = BUCKET_CONFIGS[bucket] ?? BUCKET_CONFIGS['default']!;

  // `as` cast: rate_limit_hit is not in the generated database.types.ts until `npm run db:types`
  // is run against the migrated DB. Remove the cast after regenerating. The response is still
  // validated with Zod below.
  const supabase = createSupabaseAdminClient() as unknown as {
    rpc(
      fn: 'rate_limit_hit',
      args: { p_key: string; p_window_ms: number; p_limit: number },
    ): PromiseLike<{ data: unknown; error: { message: string } | null }>;
  };

  const { data, error } = await supabase.rpc('rate_limit_hit', {
    p_key: `${userId}:${bucket}`,
    p_window_ms: config.windowMs,
    p_limit: config.limit,
  });
  if (error) throw new Error(`rateLimit failed for bucket ${bucket}: ${error.message}`);

  const row = z.array(HitRowSchema).min(1).parse(data)[0]!;
  if (!row.allowed) throw new RateLimitError(bucket, row.retry_after_ms);
}
