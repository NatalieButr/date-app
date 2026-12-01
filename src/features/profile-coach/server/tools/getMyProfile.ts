import 'server-only';

import { createSupabaseServerClient } from '@/shared/api/supabase/server';
import type { Database } from '@/shared/api/supabase/database.types';

export type FullProfile = Database['public']['Tables']['profiles']['Row'];

export async function getMyProfileTool(viewerId: string): Promise<FullProfile | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', viewerId)
    .maybeSingle();

  if (error) throw new Error(`profile fetch failed: ${error.message}`);
  return data;
}
