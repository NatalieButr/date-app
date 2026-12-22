import type { ReactNode } from 'react';

import { getCurrentViewer } from '@/entities/viewer/server';
import type { Viewer } from '@/entities/viewer';

import { NavBar } from './NavBar';

interface AppShellProps {
  children: ReactNode;
  /** Test seam: override the viewer lookup (defaults to the current session). */
  viewer?: Promise<Viewer | null>;
}

export function AppShell({ children, viewer }: AppShellProps) {
  // Not awaited: the nav renders at once and the avatar streams in via Suspense.
  const viewerPromise = viewer ?? getCurrentViewer().catch(() => null);

  return (
    <div className="flex min-h-dvh flex-col">
      <NavBar viewer={viewerPromise} />
      <main className="mx-auto w-full max-w-screen-md flex-1 px-4 py-6">{children}</main>
    </div>
  );
}
