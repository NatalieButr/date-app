import { beforeEach, describe, expect, it, vi } from 'vitest';

const maybeSingle = vi.fn();
const eq = vi.fn(() => ({ maybeSingle }));
const select = vi.fn(() => ({ eq }));
const from = vi.fn(() => ({ select }));

vi.mock('@/shared/api/supabase/admin', () => ({
  createSupabaseAdminClient: () => ({ from }),
}));
vi.mock('@/shared/ai', () => ({ embed: vi.fn() }));

import { getPublicProfile } from '../server/index';

const ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

describe('getPublicProfile', () => {
  beforeEach(() => vi.clearAllMocks());

  it('reads the public_profiles view, not the profiles table', async () => {
    maybeSingle.mockResolvedValue({ data: null, error: null });
    await getPublicProfile(ID);
    expect(from).toHaveBeenCalledWith('public_profiles');
    expect(eq).toHaveBeenCalledWith('id', ID);
  });

  it('returns null when the view has no row (unknown or not onboarded)', async () => {
    maybeSingle.mockResolvedValue({ data: null, error: null });
    await expect(getPublicProfile(ID)).resolves.toBeNull();
  });

  it('returns the parsed public profile', async () => {
    maybeSingle.mockResolvedValue({
      data: {
        id: ID,
        name: 'Alice',
        age: 27,
        gender: 'Female',
        city: 'Warsaw',
        bio: 'Hi',
        interests: ['hiking'],
        values: ['honesty'],
        seeking: null,
        avatar_url: null,
      },
      error: null,
    });
    const profile = await getPublicProfile(ID);
    expect(profile?.name).toBe('Alice');
    expect(profile).not.toHaveProperty('red_flags');
  });

  it('throws on a database error', async () => {
    maybeSingle.mockResolvedValue({ data: null, error: { message: 'boom' } });
    await expect(getPublicProfile(ID)).rejects.toThrow('getPublicProfile failed');
  });
});
