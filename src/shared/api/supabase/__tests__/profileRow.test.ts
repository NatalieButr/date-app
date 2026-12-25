import { describe, expect, it } from 'vitest';

import { ProfileRowSchema } from '../profileRow';

const row = {
  id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  name: 'Alice',
  age: 28,
  gender: 'Female',
  looking_for: ['Men'],
  city: 'Warsaw',
  bio: null,
  interests: ['hiking'],
  values: ['honesty'],
  seeking: null,
  red_flags: [],
  avatar_url: null,
  is_seed: false,
  onboarded_at: null,
  created_at: '2026-01-01T00:00:00Z',
};

describe('ProfileRowSchema (shared by entities/profile and entities/viewer)', () => {
  it('accepts a full profiles row', () => {
    expect(ProfileRowSchema.safeParse(row).success).toBe(true);
  });

  it('strips columns it does not know, such as the embedding', () => {
    const parsed = ProfileRowSchema.parse({ ...row, embedding: '[0.1,0.2]' });
    expect('embedding' in parsed).toBe(false);
  });

  it('rejects a row with a missing column', () => {
    const withoutCity: Partial<typeof row> = { ...row };
    delete withoutCity.city;
    expect(ProfileRowSchema.safeParse(withoutCity).success).toBe(false);
  });
});
