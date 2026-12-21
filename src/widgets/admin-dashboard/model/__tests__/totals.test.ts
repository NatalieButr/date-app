import { describe, expect, it } from 'vitest';

import type { MetricsByFeature } from '@/entities/ai-call';

import { fmt, fmtCost, fmtPct, toDateInput } from '../format';
import { sumTotals } from '../totals';

function row(over: Partial<MetricsByFeature>): MetricsByFeature {
  return {
    feature: 'f',
    calls: 0,
    input_tokens: 0,
    output_tokens: 0,
    cache_read_tokens: 0,
    cache_write_tokens: 0,
    cost_usd: 0,
    latency_p50_ms: 0,
    latency_p95_ms: 0,
    error_rate: 0,
    cache_hit_rate: 0,
    ...over,
  };
}

describe('sumTotals', () => {
  it('returns zeros for no metrics', () => {
    expect(sumTotals([])).toEqual({
      calls: 0,
      input_tokens: 0,
      output_tokens: 0,
      cache_read_tokens: 0,
      cost_usd: 0,
    });
  });

  it('sums every counter across features', () => {
    const totals = sumTotals([
      row({
        calls: 10,
        input_tokens: 1000,
        output_tokens: 500,
        cache_read_tokens: 200,
        cost_usd: 0.1,
      }),
      row({ calls: 5, input_tokens: 400, output_tokens: 100, cache_read_tokens: 0, cost_usd: 0.2 }),
    ]);
    expect(totals.calls).toBe(15);
    expect(totals.input_tokens).toBe(1400);
    expect(totals.output_tokens).toBe(600);
    expect(totals.cache_read_tokens).toBe(200);
    expect(totals.cost_usd).toBeCloseTo(0.3);
  });
});

describe('format helpers', () => {
  it('formats numbers, cost and percentages', () => {
    expect(fmt(1234.5, 0)).toBe('1235');
    expect(fmt(1.234)).toBe('1.23');
    expect(fmtCost(0.12345)).toBe('$0.1235');
    expect(fmtPct(0.256)).toBe('25.6%');
  });

  it('cuts an ISO timestamp to a date input value', () => {
    expect(toDateInput('2026-12-01T00:00:00.000Z')).toBe('2026-12-01');
  });
});
