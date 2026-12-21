import type { MetricsByFeature } from '@/entities/ai-call';

export interface MetricsTotals {
  calls: number;
  input_tokens: number;
  output_tokens: number;
  cache_read_tokens: number;
  cost_usd: number;
}

export function sumTotals(metrics: MetricsByFeature[]): MetricsTotals {
  return metrics.reduce(
    (acc, m) => ({
      calls: acc.calls + m.calls,
      input_tokens: acc.input_tokens + m.input_tokens,
      output_tokens: acc.output_tokens + m.output_tokens,
      cache_read_tokens: acc.cache_read_tokens + m.cache_read_tokens,
      cost_usd: acc.cost_usd + m.cost_usd,
    }),
    { calls: 0, input_tokens: 0, output_tokens: 0, cache_read_tokens: 0, cost_usd: 0 },
  );
}
