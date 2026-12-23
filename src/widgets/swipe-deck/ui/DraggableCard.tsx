'use client';

import { motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion';

import { ProfileCard } from '@/entities/profile';
import type { PublicProfile } from '@/entities/profile';

import type { SwipeDirection } from '../model/useSwipeDeck';

const SWIPE_THRESHOLD = 100;

interface DraggableCardProps {
  profile: PublicProfile;
  onSwipe: (direction: SwipeDirection) => void;
  isTop: boolean;
}

export function DraggableCard({ profile, onSwipe, isTop }: DraggableCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-20, 20]);
  const likeOpacity = useTransform(x, [20, 100], [0, 1]);
  const dislikeOpacity = useTransform(x, [-100, -20], [1, 0]);

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x > SWIPE_THRESHOLD) {
      onSwipe('like');
    } else if (info.offset.x < -SWIPE_THRESHOLD) {
      onSwipe('dislike');
    }
  }

  if (!isTop) {
    return (
      <div className="pointer-events-none absolute inset-0 z-0 scale-95 opacity-80">
        <ProfileCard profile={profile} className="h-full" />
      </div>
    );
  }

  return (
    <motion.div
      className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing"
      style={{ x, rotate }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: 1.02 }}
    >
      <motion.div
        className="absolute top-6 left-6 z-10 rounded-lg border-2 border-gold bg-background/70 px-3 py-1 text-lg font-bold tracking-widest text-gold rotate-[-15deg]"
        style={{ opacity: likeOpacity }}
      >
        LIKE
      </motion.div>
      <motion.div
        className="absolute top-6 right-6 z-10 rounded-lg border-2 border-destructive bg-background/70 px-3 py-1 text-lg font-bold tracking-widest text-destructive rotate-[15deg]"
        style={{ opacity: dislikeOpacity }}
      >
        NOPE
      </motion.div>
      <ProfileCard profile={profile} className="h-full" />
    </motion.div>
  );
}
