'use client';

import { useState, useTransition } from 'react';

import type { MetricsSummary } from '@/entities/ai-call';

import { toDateInput } from './format';

/** Date-range filter state + fetching of `/api/admin/metrics` for the dashboard. */
export function useMetricsFilter(initial: MetricsSummary) {
  const [summary, setSummary] = useState<MetricsSummary>(initial);
  const [range, setRange] = useState({
    from: toDateInput(initial.from),
    to: toDateInput(initial.to),
  });
  const [error, setError] = useState('');
  const [loading, startTransition] = useTransition();

  function apply() {
    startTransition(async () => {
      setError('');
      try {
        const params = new URLSearchParams(range);
        const res = await fetch(`/api/admin/metrics?${params.toString()}`);
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
          setError(data.error?.message ?? `Error ${res.status}`);
          return;
        }
        // cast: the endpoint returns MetricsSummary (validated server-side by MetricsSummarySchema)
        setSummary((await res.json()) as MetricsSummary);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Request failed');
      }
    });
  }

  return {
    summary,
    from: range.from,
    to: range.to,
    setFrom: (from: string) => setRange((r) => ({ ...r, from })),
    setTo: (to: string) => setRange((r) => ({ ...r, to })),
    loading,
    error,
    apply,
  };
}
