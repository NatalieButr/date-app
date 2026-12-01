'use server';

import { revalidatePath } from 'next/cache';

import { requireViewer } from '@/entities/viewer/server';
import { createSupabaseServerClient } from '@/shared/api/supabase/server';
import type { Database } from '@/shared/api/supabase/database.types';

import { ApplyCoachSuggestionSchema } from '../model/schemas';

type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];

export async function applyCoachSuggestion(rawInput: unknown): Promise<{ error?: string }> {
  const parsed = ApplyCoachSuggestionSchema.safeParse(rawInput);
  if (!parsed.success) return { error: parsed.error.message };

  let viewer;
  try {
    viewer = await requireViewer();
  } catch {
    return { error: 'Not authenticated' };
  }

  const { field, value } = parsed.data;

  // Build a fully-typed update object; embedding is cleared so re-embedding runs on next feed load.
  const patch: ProfileUpdate = { embedding: null };
  switch (field) {
    case 'bio':
      patch.bio = typeof value === 'string' ? value : (value[0] ?? null);
      break;
    case 'seeking':
      patch.seeking = typeof value === 'string' ? value : (value[0] ?? null);
      break;
    case 'interests':
      patch.interests = Array.isArray(value) ? value : [value];
      break;
    case 'red_flags':
      patch.red_flags = Array.isArray(value) ? value : [value];
      break;
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('profiles').update(patch).eq('id', viewer.id);

  if (error) return { error: error.message };

  revalidatePath('/feed');
  return {};
}
