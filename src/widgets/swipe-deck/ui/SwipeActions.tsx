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
        className="h-14 w-14 rounded-full text-2xl border-2 border-red-300 hover:bg-red-50 hover:border-red-400"
        onClick={() => onSwipe('dislike')}
        disabled={disabled}
        aria-label="Dislike"
      >
        ✕
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="h-14 w-14 rounded-full text-2xl border-2 border-green-300 hover:bg-green-50 hover:border-green-400"
        onClick={() => onSwipe('like')}
        disabled={disabled}
        aria-label="Like"
      >
        ♥
      </Button>
    </div>
  );
}
