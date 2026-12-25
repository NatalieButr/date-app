import { describe, expect, it } from 'vitest';

import { ViewerSchema } from '../model/schemas';

const ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

const profile = {
  id: ID,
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
  onboarded_at: null,
  is_seed: false,
  created_at: '2026-01-01T00:00:00Z',
};

const viewer = { id: ID, email: 'alice@example.com', profile };

describe('ViewerSchema', () => {
  it('accepts a viewer with a full profile', () => {
    expect(ViewerSchema.safeParse(viewer).success).toBe(true);
  });

  it('rejects an invalid email', () => {
    expect(ViewerSchema.safeParse({ ...viewer, email: 'not-an-email' }).success).toBe(false);
  });

  it('rejects an id that is not a uuid', () => {
    expect(ViewerSchema.safeParse({ ...viewer, id: '123' }).success).toBe(false);
  });

  it('rejects a viewer without a profile', () => {
    const noProfile: Partial<typeof viewer> = { ...viewer };
    delete noProfile.profile;
    expect(ViewerSchema.safeParse(noProfile).success).toBe(false);
  });

  it('rejects a profile with a missing required column', () => {
    const incomplete: Partial<typeof profile> = { ...profile };
    delete incomplete.city;
    expect(ViewerSchema.safeParse({ ...viewer, profile: incomplete }).success).toBe(false);
  });

  it('accepts an onboarded viewer', () => {
    const onboarded = { ...viewer, profile: { ...profile, onboarded_at: '2026-02-01T00:00:00Z' } };
    expect(ViewerSchema.safeParse(onboarded).success).toBe(true);
  });
});
