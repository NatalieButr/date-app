import type { MetricsSummary } from '@/entities/ai-call';
import { AdminDashboard } from '@/widgets/admin-dashboard';

const INITIAL: MetricsSummary = {
  metrics: [
    {
      feature: 'onboarding',
      calls: 10,
      input_tokens: 1000,
      output_tokens: 500,
      cache_read_tokens: 200,
      cache_write_tokens: 0,
      cost_usd: 0.1234,
      latency_p50_ms: 800,
      latency_p95_ms: 2000,
      error_rate: 0.1,
      cache_hit_rate: 0.25,
    },
    {
      feature: 'wingman',
      calls: 5,
      input_tokens: 400,
      output_tokens: 100,
      cache_read_tokens: 0,
      cache_write_tokens: 0,
      cost_usd: 0.0766,
      latency_p50_ms: 1200,
      latency_p95_ms: 3000,
      error_rate: 0,
      cache_hit_rate: 0,
    },
  ],
  total_cost_usd: 0.2,
  cost_per_user_day: 0.05,
  from: '2026-12-01T00:00:00.000Z',
  to: '2026-12-07T00:00:00.000Z',
};

/** Test-only page: AdminDashboard with fixed data (KAN-41). */
export function AdminDashboardTestPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold">Admin dashboard (test)</h1>
      <AdminDashboard initial={INITIAL} />
    </main>
  );
}
