import { describe, expect, it } from 'vitest';

import {
  ProfileRowSchema,
  PublicProfileSchema,
  SeedBatchSchema,
  SeedProfileSchema,
} from '../model/schemas';

const ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

const publicProfile = {
  id: ID,
  name: 'Alice',
  age: 28,
  gender: 'Female',
  city: 'Warsaw',
  bio: null,
  interests: ['hiking'],
  values: ['honesty'],
  seeking: null,
  avatar_url: null,
};

const profileRow = {
  ...publicProfile,
  looking_for: ['Men'],
  red_flags: [],
  is_seed: false,
  onboarded_at: null,
  created_at: '2026-01-01T00:00:00Z',
};

const seedProfile = {
  name: 'Bob',
  age: 30,
  gender: 'Male',
  looking_for: ['Women'],
  city: 'Krakow',
  bio: 'Climber and coffee snob.',
  interests: ['climbing'],
  values: ['curiosity'],
  seeking: 'Someone to explore with',
  red_flags: [],
};

describe('PublicProfileSchema', () => {
  it('accepts a valid public profile', () => {
    expect(PublicProfileSchema.safeParse(publicProfile).success).toBe(true);
  });

  it('rejects an id that is not a uuid', () => {
    expect(PublicProfileSchema.safeParse({ ...publicProfile, id: 'nope' }).success).toBe(false);
  });

  it('rejects a non-integer age', () => {
    expect(PublicProfileSchema.safeParse({ ...publicProfile, age: 27.5 }).success).toBe(false);
  });

  it('strips private fields so they never reach other users', () => {
    const parsed = PublicProfileSchema.parse(profileRow);
    expect(parsed).not.toHaveProperty('looking_for');
    expect(parsed).not.toHaveProperty('red_flags');
    expect(parsed).not.toHaveProperty('is_seed');
  });
});

describe('ProfileRowSchema', () => {
  it('accepts a full row', () => {
    expect(ProfileRowSchema.safeParse(profileRow).success).toBe(true);
  });

  it('rejects a row without created_at', () => {
    const row: Partial<typeof profileRow> = { ...profileRow };
    delete row.created_at;
    expect(ProfileRowSchema.safeParse(row).success).toBe(false);
  });

  it('accepts null for the nullable columns only', () => {
    const filled = { ...profileRow, bio: 'Hi', seeking: 'Someone kind' };
    expect(ProfileRowSchema.safeParse(filled).success).toBe(true);
    expect(ProfileRowSchema.safeParse({ ...filled, bio: null, seeking: null }).success).toBe(true);
    expect(ProfileRowSchema.safeParse({ ...filled, name: null }).success).toBe(false);
  });
});

describe('SeedProfileSchema', () => {
  it('accepts a valid generated profile', () => {
    expect(SeedProfileSchema.safeParse(seedProfile).success).toBe(true);
  });

  it.each([18, 99])('accepts the boundary age %i', (age) => {
    expect(SeedProfileSchema.safeParse({ ...seedProfile, age }).success).toBe(true);
  });

  it.each([17, 100])('rejects age %i', (age) => {
    expect(SeedProfileSchema.safeParse({ ...seedProfile, age }).success).toBe(false);
  });

  it.each(['looking_for', 'interests', 'values'] as const)('requires a non-empty %s', (key) => {
    expect(SeedProfileSchema.safeParse({ ...seedProfile, [key]: [] }).success).toBe(false);
  });

  it('allows empty red_flags', () => {
    expect(SeedProfileSchema.safeParse({ ...seedProfile, red_flags: [] }).success).toBe(true);
  });
});

describe('SeedBatchSchema', () => {
  const batchOf = (n: number) => ({ profiles: Array.from({ length: n }, () => seedProfile) });

  it('accepts exactly 10 profiles', () => {
    expect(SeedBatchSchema.safeParse(batchOf(10)).success).toBe(true);
  });

  it.each([9, 11])('rejects %i profiles', (n) => {
    expect(SeedBatchSchema.safeParse(batchOf(n)).success).toBe(false);
  });

  it('rejects a batch with one invalid profile', () => {
    const batch = batchOf(10);
    batch.profiles[3] = { ...seedProfile, age: 12 };
    expect(SeedBatchSchema.safeParse(batch).success).toBe(false);
  });
});
