import { Skeleton } from '@/shared/ui/skeleton';

/** Loading placeholder with the same layout as AdminDashboard (3 summary cards + table). */
export function AdminDashboardSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-64 rounded-lg" />
    </div>
  );
}
