import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock server-only before any imports
vi.mock('server-only', () => ({}));

// Use module-level fn references so we avoid importing restricted modules directly.
const mockAdminFrom = vi.fn();
vi.mock('@/shared/api/supabase/admin', () => ({
  createSupabaseAdminClient: () => ({ from: mockAdminFrom }),
}));

const mockServerFrom = vi.fn();
vi.mock('@/shared/api/supabase/server', () => ({
  createSupabaseServerClient: () => Promise.resolve({ from: mockServerFrom }),
}));

import { getSwipesSummaryTool } from '../server/tools/getSwipesSummary';
import { getMyProfileTool } from '../server/tools/getMyProfile';

describe('getSwipesSummaryTool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns liked and disliked IDs', async () => {
    const chainLikes = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi
        .fn()
        .mockResolvedValue({ data: [{ target_id: 'a' }, { target_id: 'b' }], error: null }),
    };
    const chainDislikes = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({ data: [{ target_id: 'c' }], error: null }),
    };

    mockAdminFrom.mockReturnValueOnce(chainLikes).mockReturnValueOnce(chainDislikes);

    const result = await getSwipesSummaryTool('viewer-1');
    expect(result.likedIds).toEqual(['a', 'b']);
    expect(result.dislikedIds).toEqual(['c']);
  });

  it('throws on DB error', async () => {
    const chain = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({ data: null, error: { message: 'DB error' } }),
    };
    mockAdminFrom.mockReturnValue(chain);

    await expect(getSwipesSummaryTool('viewer-1')).rejects.toThrow('swipes fetch failed');
  });
});

describe('getMyProfileTool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns profile row', async () => {
    mockServerFrom.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({
        data: { id: 'viewer-1', name: 'Alice', bio: 'Hello' },
        error: null,
      }),
    });

    const profile = await getMyProfileTool('viewer-1');
    expect(profile).not.toBeNull();
    expect(profile?.name).toBe('Alice');
  });

  it('returns null when not found', async () => {
    mockServerFrom.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
    });

    const profile = await getMyProfileTool('missing-id');
    expect(profile).toBeNull();
  });

  it('throws on DB error', async () => {
    mockServerFrom.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: { message: 'DB down' } }),
    });

    await expect(getMyProfileTool('viewer-1')).rejects.toThrow('profile fetch failed');
  });
});
