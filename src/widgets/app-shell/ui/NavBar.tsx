'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense } from 'react';

import { signOut } from '@/features/auth-by-email/server';
import type { Viewer } from '@/entities/viewer';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Skeleton } from '@/shared/ui/skeleton';

import { NavAvatar } from './NavAvatar';

const NAV_LINKS = [
  { href: '/feed', label: 'Feed' },
  { href: '/matches', label: 'Matches' },
  { href: '/wingman', label: 'Wingman' },
];

interface NavBarProps {
  viewer: Promise<Viewer | null>;
}

export function NavBar({ viewer }: NavBarProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
      <nav className="mx-auto flex h-14 max-w-screen-md items-center gap-4 px-4">
        <Link href="/feed" className="mr-2 font-display text-lg font-bold tracking-wide text-gold">
          Spark
        </Link>

        <div className="flex flex-1 items-center gap-1">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname.startsWith(href) ? 'page' : undefined}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent ${
                pathname.startsWith(href)
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground'
              }`}
            >
              {label}
              {/* TODO(T-06): matches badge */}
              {href === '/matches' ? (
                <Badge
                  variant="secondary"
                  className="ml-1.5 h-4 min-w-4 px-1 text-[10px]"
                  aria-label="0 new matches"
                >
                  0
                </Badge>
              ) : null}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Suspense
            fallback={
              <Skeleton
                role="status"
                aria-label="Loading account"
                className="h-8 w-8 rounded-full"
              />
            }
          >
            <NavAvatar viewer={viewer} />
          </Suspense>
          <form action={signOut}>
            <Button variant="ghost" size="sm" type="submit" className="text-muted-foreground">
              Sign out
            </Button>
          </form>
        </div>
      </nav>
    </header>
  );
}
