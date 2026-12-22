'use client';

import { useCallback, useState, useTransition } from 'react';

import type { PublicProfile } from '@/entities/profile';

export type SwipeDirection = 'like' | 'dislike';

export interface Match {
  matchId: string;
  otherName: string;
}

/** Deck state for the feed: remaining profiles, in-flight swipe and the last match. */
export function useSwipeDeck(initialProfiles: PublicProfile[]) {
  const [profiles, setProfiles] = useState<PublicProfile[]>(initialProfiles);
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, startTransition] = useTransition();

  const swipe = useCallback(
    (direction: SwipeDirection) => {
      const top = profiles[0];
      if (!top) return;

      setProfiles((prev) => prev.slice(1));

      // isPending stays true until the request settles, so the buttons stay disabled meanwhile.
      startTransition(async () => {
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
        }
      });
    },
    [profiles],
  );

  const closeMatch = useCallback(() => setMatch(null), []);

  return { profiles, loading, match, swipe, closeMatch };
}
