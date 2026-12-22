'use client';

import { useActionState } from 'react';

import type { MetricsSummary } from '@/entities/ai-call';

import { toDateInput } from './format';

interface MetricsFilterState {
  summary: MetricsSummary;
  error: string;
  /** Last submitted range: React 19 resets the form after each action, to these defaults. */
  from: string;
  to: string;
}

async function applyFilter(
  prev: MetricsFilterState,
  formData: FormData,
): Promise<MetricsFilterState> {
  const from = formData.get('from');
  const to = formData.get('to');
  const range = {
    from: typeof from === 'string' ? from : prev.from,
    to: typeof to === 'string' ? to : prev.to,
  };

  try {
    const res = await fetch(`/api/admin/metrics?${new URLSearchParams(range).toString()}`);
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      return { ...prev, ...range, error: data.error?.message ?? `Error ${res.status}` };
    }
    // cast: the endpoint returns MetricsSummary (validated server-side by MetricsSummarySchema)
    return { summary: (await res.json()) as MetricsSummary, error: '', ...range };
  } catch (err) {
    return { ...prev, ...range, error: err instanceof Error ? err.message : 'Request failed' };
  }
}

/** Date-range filter of the dashboard: a form action that fetches `/api/admin/metrics`. */
export function useMetricsFilter(initial: MetricsSummary) {
  const [state, action, loading] = useActionState(applyFilter, {
    summary: initial,
    error: '',
    from: toDateInput(initial.from),
    to: toDateInput(initial.to),
  });

  return { ...state, action, loading };
}
