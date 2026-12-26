import { beforeEach, describe, expect, it, vi } from 'vitest';

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));

vi.mock('@/shared/api/supabase/admin', () => ({
  createSupabaseAdminClient: () => ({ rpc }),
}));

import { RateLimitError } from '../errors';
import { rateLimit } from '../rate-limit';

const allowed = { data: [{ allowed: true, retry_after_ms: 1000 }], error: null };
const blocked = { data: [{ allowed: false, retry_after_ms: 4500 }], error: null };

beforeEach(() => {
  rpc.mockReset();
});

describe('rateLimit', () => {
  it('resolves when the RPC reports the call as allowed', async () => {
    rpc.mockResolvedValue(allowed);
    await expect(rateLimit('u1', 'default')).resolves.toBeUndefined();
  });

  it('throws RateLimitError with bucket and retryAfterMs when blocked', async () => {
    rpc.mockResolvedValue(blocked);
    const err = await rateLimit('u1', 'coach').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(RateLimitError);
    expect((err as RateLimitError).bucket).toBe('coach');
    expect((err as RateLimitError).retryAfterMs).toBe(4500);
  });

  it('sends a per-user, per-bucket key and the default limits', async () => {
    rpc.mockResolvedValue(allowed);
    await rateLimit('u1', 'default');
    expect(rpc).toHaveBeenCalledWith('rate_limit_hit', {
      p_key: 'u1:default',
      p_window_ms: 60_000,
      p_limit: 30,
    });
  });

  it('uses the daily limits for the wingman bucket', async () => {
    rpc.mockResolvedValue(allowed);
    await rateLimit('u1', 'wingman');
    expect(rpc).toHaveBeenCalledWith('rate_limit_hit', {
      p_key: 'u1:wingman',
      p_window_ms: 86_400_000,
      p_limit: 100,
    });
  });

  it('falls back to the default limits for an unknown bucket but keeps its own key', async () => {
    rpc.mockResolvedValue(allowed);
    await rateLimit('u1', 'unknown');
    expect(rpc).toHaveBeenCalledWith('rate_limit_hit', {
      p_key: 'u1:unknown',
      p_window_ms: 60_000,
      p_limit: 30,
    });
  });

  it('fails closed when the DB call errors', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'connection refused' } });
    await expect(rateLimit('u1', 'default')).rejects.toThrow(/connection refused/);
  });

  it('fails closed on a malformed RPC response', async () => {
    rpc.mockResolvedValue({ data: [], error: null });
    await expect(rateLimit('u1', 'default')).rejects.toThrow();
  });
});
