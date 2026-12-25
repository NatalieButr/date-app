import 'server-only';

import { embed } from '@/shared/ai';
import { createSupabaseAdminClient } from '@/shared/api/supabase/admin';
import {
  PublicProfileSchema,
  ProfileRowSchema,
  type PublicProfile,
  type ProfileRow,
} from '../model/schemas';

export async function upsertProfileEmbedding(id: string, embedding: number[]): Promise<void> {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from('profiles')
    .update({ embedding: `[${embedding.join(',')}]` })
    .eq('id', id);
  if (error) throw new Error(`upsertProfileEmbedding failed for ${id}: ${error.message}`);
}

export async function searchProfilesByVector(
  viewerId: string,
  limit: number,
): Promise<PublicProfile[]> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.rpc('match_candidates', {
    viewer: viewerId,
    k: limit,
  });
  if (error) throw new Error(`searchProfilesByVector failed: ${error.message}`);
  return (data ?? []).map((row: unknown) => PublicProfileSchema.parse(row));
}

export async function searchProfilesByQuery(
  viewerId: string,
  query: string,
  limit: number,
  city?: string,
): Promise<PublicProfile[]> {
  const embeddings = await embed([query], 'query', { feature: 'wingman', userId: viewerId });
  const queryEmbedding = embeddings[0];
  if (!queryEmbedding) throw new Error('searchProfilesByQuery: embedding failed');
  const supabase = createSupabaseAdminClient();
  const embeddingStr = `[${queryEmbedding.join(',')}]`;

  const { data, error } = await supabase.rpc('search_profiles_by_embedding', {
    query_embedding: embeddingStr,
    exclude_id: viewerId,
    k: limit,
    filter_city: city ?? undefined,
  });
  if (error) throw new Error(`searchProfilesByQuery failed: ${error.message}`);
  return (data ?? []).map((row: unknown) => PublicProfileSchema.parse(row));
}

// Reads the full row through the admin client (bypasses RLS). Use it only for the viewer's own
// profile or for a match partner. For an id that comes from a model or a request use
// getPublicProfile() below (KAN-71, SPEC §17).
export async function getProfile(id: string): Promise<ProfileRow | null> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from('profiles').select('*').eq('id', id).single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw new Error(`getProfile failed for ${id}: ${error.message}`);
  }
  return ProfileRowSchema.parse(data);
}

// Same data as the public_profiles view: only onboarded profiles and only public columns.
// Returns null for an unknown or not-yet-onboarded id.
export async function getPublicProfile(id: string): Promise<PublicProfile | null> {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from('public_profiles')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(`getPublicProfile failed for ${id}: ${error.message}`);
  return data ? PublicProfileSchema.parse(data) : null;
}
