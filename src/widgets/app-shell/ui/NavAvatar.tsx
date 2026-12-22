'use client';

import { use } from 'react';

import type { Viewer } from '@/entities/viewer';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar';

interface NavAvatarProps {
  viewer: Promise<Viewer | null>;
}

/** Reads the viewer promise started on the server (suspends until it resolves). */
export function NavAvatar({ viewer }: NavAvatarProps) {
  const current = use(viewer);

  const initials = current?.profile.name
    ? current.profile.name.slice(0, 2).toUpperCase()
    : (current?.email.slice(0, 2).toUpperCase() ?? '?');

  return (
    <Avatar className="h-8 w-8">
      <AvatarImage src={current?.profile.avatar_url ?? undefined} alt={current?.profile.name} />
      <AvatarFallback className="text-xs">{initials}</AvatarFallback>
    </Avatar>
  );
}
