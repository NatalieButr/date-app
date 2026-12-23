import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { getAdminMetrics } from '@/entities/ai-call/server';
import { isAdmin, requireViewer } from '@/entities/viewer/server';
import { AdminDashboard, AdminDashboardSkeleton } from '@/widgets/admin-dashboard';
import { AppShell } from '@/widgets/app-shell';

async function AdminContent() {
  const summary = await getAdminMetrics();
  return <AdminDashboard initial={summary} />;
}

/** The page is behind login and 404s for non-admins; keep it out of search results anyway. */
export const adminMetadata: Metadata = { robots: { index: false, follow: false } };

export async function AdminPage() {
  // Check access before anything is streamed: inside Suspense the shell (and heading) would already
  // be sent with a 200. requireViewer is cache()d, so AppShell reuses this lookup.
  const viewer = await requireViewer();
  if (!isAdmin(viewer.email)) notFound();

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Admin — AI metrics</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Calls, tokens, cost and latency by feature.
          </p>
        </div>
        <Suspense fallback={<AdminDashboardSkeleton />}>
          <AdminContent />
        </Suspense>
      </div>
    </AppShell>
  );
}
