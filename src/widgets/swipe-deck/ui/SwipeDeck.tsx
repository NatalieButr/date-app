'use client';

import type { PublicProfile } from '@/entities/profile';

import { useSwipeDeck } from '../model/useSwipeDeck';
import { DraggableCard } from './DraggableCard';
import { MatchModal } from './MatchModal';
import { SwipeActions } from './SwipeActions';

interface SwipeDeckProps {
  initialProfiles: PublicProfile[];
}

export function SwipeDeck({ initialProfiles }: SwipeDeckProps) {
  const { profiles, loading, match, swipe, closeMatch } = useSwipeDeck(initialProfiles);

  if (profiles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
        <p className="text-4xl">✨</p>
        <p className="font-semibold text-lg">You&apos;re all caught up!</p>
        <p className="text-muted-foreground text-sm">
          No more profiles for now — check back later.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative w-full max-w-sm h-[480px]">
        {profiles.slice(0, 2).map((profile, index) => (
          <DraggableCard key={profile.id} profile={profile} onSwipe={swipe} isTop={index === 0} />
        ))}
      </div>

      <SwipeActions disabled={loading} onSwipe={swipe} />

      {match ? (
        <MatchModal matchId={match.matchId} otherName={match.otherName} onClose={closeMatch} />
      ) : null}
    </div>
  );
}
