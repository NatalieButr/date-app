'use client';

import { useState } from 'react';

import type { MetricsSummary } from '@/entities/ai-call';

import { toDateInput } from './format';

/** Date-range filter state + fetching of `/api/admin/metrics` for the dashboard. */
export function useMetricsFilter(initial: MetricsSummary) {
  const [summary, setSummary] = useState<MetricsSummary>(initial);
  const [from, setFrom] = useState(toDateInput(initial.from));
  const [to, setTo] = useState(toDateInput(initial.to));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function apply() {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ from, to });
      const res = await fetch(`/api/admin/metrics?${params.toString()}`);
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
        setError(data.error?.message ?? `Error ${res.status}`);
        return;
      }
      // cast: the endpoint returns MetricsSummary (validated server-side by MetricsSummarySchema)
      const data = (await res.json()) as MetricsSummary;
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setLoading(false);
    }
  }

  return { summary, from, to, setFrom, setTo, loading, error, apply };
}
