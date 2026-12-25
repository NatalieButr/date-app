import 'server-only';

import { getPublicProfile } from '@/entities/profile/server';
import type { PublicProfile } from '@/entities/profile';

import { GetProfileInputSchema } from '../../model/schemas';

// The id comes from the model, so read only what public_profiles shows (KAN-71).
export async function getProfileTool(rawInput: unknown): Promise<PublicProfile | null> {
  const { id } = GetProfileInputSchema.parse(rawInput);
  return getPublicProfile(id);
}
