import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getPublicProfile, getProfile } = vi.hoisted(() => ({
  getPublicProfile: vi.fn(),
  getProfile: vi.fn(),
}));

vi.mock('@/entities/profile/server', () => ({ getPublicProfile, getProfile }));

import { getProfileTool } from '../server/tools/getProfile';

const ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

describe('get_profile tool', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns null for a profile that public_profiles does not show', async () => {
    getPublicProfile.mockResolvedValue(null);
    await expect(getProfileTool({ id: ID })).resolves.toBeNull();
  });

  it('never reads the full profiles row', async () => {
    getPublicProfile.mockResolvedValue(null);
    await getProfileTool({ id: ID });
    expect(getProfile).not.toHaveBeenCalled();
    expect(getPublicProfile).toHaveBeenCalledWith(ID);
  });

  it('rejects an id that is not a uuid', async () => {
    await expect(getProfileTool({ id: 'not-a-uuid' })).rejects.toThrow();
    expect(getPublicProfile).not.toHaveBeenCalled();
  });
});
