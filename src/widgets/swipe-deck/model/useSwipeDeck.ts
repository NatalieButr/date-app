'use client';

import { useCallback, useState } from 'react';

import type { PublicProfile } from '@/entities/profile';

export type SwipeDirection = 'like' | 'dislike';

export interface Match {
  matchId: string;
  otherName: string;
}

/** Deck state for the feed: remaining profiles, in-flight swipe and the last match. */
export function useSwipeDeck(initialProfiles: PublicProfile[]) {
  const [profiles, setProfiles] = useState<PublicProfile[]>(initialProfiles);
  const [loading, setLoading] = useState(false);
  const [match, setMatch] = useState<Match | null>(null);

  const swipe = useCallback(
    async (direction: SwipeDirection) => {
      const top = profiles[0];
      if (!top) return;

      setProfiles((prev) => prev.slice(1));
      setLoading(true);

      try {
        const res = await fetch('/api/swipe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetId: top.id, direction }),
        });
        if (!res.ok) return;
        // cast: the endpoint returns { matched, matchId? } (validated server-side)
        const data = (await res.json()) as { matched: boolean; matchId?: string };
        if (data.matched && data.matchId) {
          setMatch({ matchId: data.matchId, otherName: top.name });
        }
      } catch {
        // non-critical — optimistic removal already applied
      } finally {
        setLoading(false);
      }
    },
    [profiles],
  );

  const closeMatch = useCallback(() => setMatch(null), []);

  return { profiles, loading, match, swipe, closeMatch };
}
