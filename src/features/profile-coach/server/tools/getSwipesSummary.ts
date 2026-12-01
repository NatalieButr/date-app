import 'server-only';

import { createSupabaseAdminClient } from '@/shared/api/supabase/admin';

export interface SwipesSummary {
  likedIds: string[];
  dislikedIds: string[];
}

export async function getSwipesSummaryTool(viewerId: string): Promise<SwipesSummary> {
  const admin = createSupabaseAdminClient();

  const [likesRes, dislikesRes] = await Promise.all([
    admin
      .from('swipes')
      .select('target_id')
      .eq('swiper_id', viewerId)
      .eq('direction', 'like')
      .order('created_at', { ascending: false })
      .limit(50),
    admin
      .from('swipes')
      .select('target_id')
      .eq('swiper_id', viewerId)
      .eq('direction', 'dislike')
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  if (likesRes.error) throw new Error(`swipes fetch failed: ${likesRes.error.message}`);
  if (dislikesRes.error) throw new Error(`swipes fetch failed: ${dislikesRes.error.message}`);

  return {
    likedIds: likesRes.data.map((r) => r.target_id),
    dislikedIds: dislikesRes.data.map((r) => r.target_id),
  };
}
