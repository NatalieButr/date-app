import { z } from 'zod';

import type { Database } from './database.types';

/**
 * Shape of a `profiles` row without the pgvector `embedding` column.
 * Single source of truth for entities/profile and entities/viewer (same-layer slices
 * cannot import each other, SPEC §4).
 */
export const ProfileRowSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  age: z.number().int(),
  gender: z.string(),
  looking_for: z.array(z.string()),
  city: z.string(),
  bio: z.string().nullable(),
  interests: z.array(z.string()),
  values: z.array(z.string()),
  seeking: z.string().nullable(),
  red_flags: z.array(z.string()),
  avatar_url: z.string().nullable(),
  is_seed: z.boolean(),
  onboarded_at: z.string().nullable(),
  created_at: z.string(),
});
export type ProfileRow = z.infer<typeof ProfileRowSchema>;

// Compile-time drift guard: if a column is added to, removed from or retyped in `profiles`
// (after `npm run db:types`), `npm run typecheck` fails until the schema above is updated.
type DbProfileRow = Omit<Database['public']['Tables']['profiles']['Row'], 'embedding'>;
type AssertTrue<T extends true> = T;
// Exported only so the compiler evaluates it; nothing imports it.
export type ProfileRowMatchesDb = AssertTrue<
  [ProfileRow] extends [DbProfileRow] ? ([DbProfileRow] extends [ProfileRow] ? true : false) : false
>;
