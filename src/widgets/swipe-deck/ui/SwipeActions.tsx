import { Button } from '@/shared/ui/button';

import type { SwipeDirection } from '../model/useSwipeDeck';

interface SwipeActionsProps {
  disabled: boolean;
  onSwipe: (direction: SwipeDirection) => void;
}

export function SwipeActions({ disabled, onSwipe }: SwipeActionsProps) {
  return (
    <div className="flex gap-8">
      <Button
        variant="outline"
        size="icon"
        className="h-14 w-14 rounded-full border-2 border-destructive/70 text-2xl text-destructive shadow-[0_0_20px_-6px] shadow-destructive/60 hover:border-destructive hover:bg-destructive/15"
        onClick={() => onSwipe('dislike')}
        disabled={disabled}
        aria-label="Dislike"
      >
        ✕
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="h-14 w-14 rounded-full border-2 border-gold/70 text-2xl text-gold shadow-[0_0_20px_-6px] shadow-gold/60 hover:border-gold hover:bg-gold/15"
        onClick={() => onSwipe('like')}
        disabled={disabled}
        aria-label="Like"
      >
        ♥
      </Button>
    </div>
  );
}
