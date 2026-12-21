'use client';

import type { MetricsSummary } from '@/entities/ai-call';
import { Skeleton } from '@/shared/ui/skeleton';

import { sumTotals } from '../model/totals';
import { useMetricsFilter } from '../model/useMetricsFilter';
import { MetricsFilterForm } from './MetricsFilterForm';
import { MetricsSummaryCards } from './MetricsSummaryCards';
import { MetricsTable } from './MetricsTable';

interface AdminDashboardProps {
  initial: MetricsSummary;
}

export function AdminDashboard({ initial }: AdminDashboardProps) {
  const filter = useMetricsFilter(initial);
  const { summary, loading, error } = filter;
  const totals = sumTotals(summary.metrics);

  return (
    <div className="space-y-6">
      <MetricsFilterForm
        from={filter.from}
        to={filter.to}
        loading={loading}
        onFromChange={filter.setFrom}
        onToChange={filter.setTo}
        onSubmit={() => void filter.apply()}
      />

      {error ? (
        <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : summary.metrics.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          No AI calls in this period.
        </p>
      ) : (
        <>
          <MetricsSummaryCards
            totalCostUsd={summary.total_cost_usd}
            costPerUserDay={summary.cost_per_user_day}
            totalCalls={totals.calls}
          />
          <MetricsTable metrics={summary.metrics} totals={totals} />
        </>
      )}
    </div>
  );
}
