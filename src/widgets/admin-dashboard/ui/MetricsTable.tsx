import type { MetricsByFeature } from '@/entities/ai-call';

import { fmt, fmtCost, fmtPct } from '../model/format';
import type { MetricsTotals } from '../model/totals';

interface MetricsTableProps {
  metrics: MetricsByFeature[];
  totals: MetricsTotals;
}

const COLUMNS = [
  'Feature',
  'Calls',
  'In tokens',
  'Out tokens',
  'Cache read',
  'Cost',
  'p50 ms',
  'p95 ms',
  'Errors',
  'Cache hit',
];

export function MetricsTable({ metrics, totals }: MetricsTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm" aria-label="AI call metrics">
        <thead className="bg-muted/50">
          <tr>
            {COLUMNS.map((col, i) => (
              <th
                key={col}
                className={`px-3 py-2 font-medium ${i === 0 ? 'text-left' : 'text-right'}`}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {metrics.map((m) => (
            <tr key={m.feature} className="hover:bg-muted/30">
              <td className="px-3 py-2 font-mono text-xs">{m.feature}</td>
              <td className="px-3 py-2 text-right">{m.calls.toLocaleString()}</td>
              <td className="px-3 py-2 text-right">{m.input_tokens.toLocaleString()}</td>
              <td className="px-3 py-2 text-right">{m.output_tokens.toLocaleString()}</td>
              <td className="px-3 py-2 text-right">{m.cache_read_tokens.toLocaleString()}</td>
              <td className="px-3 py-2 text-right font-medium">{fmtCost(m.cost_usd)}</td>
              <td className="px-3 py-2 text-right">{fmt(m.latency_p50_ms, 0)}</td>
              <td className="px-3 py-2 text-right">{fmt(m.latency_p95_ms, 0)}</td>
              <td className="px-3 py-2 text-right">{fmtPct(m.error_rate)}</td>
              <td className="px-3 py-2 text-right">{fmtPct(m.cache_hit_rate)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t bg-muted/50 font-medium">
          <tr>
            <td className="px-3 py-2">Total</td>
            <td className="px-3 py-2 text-right">{totals.calls.toLocaleString()}</td>
            <td className="px-3 py-2 text-right">{totals.input_tokens.toLocaleString()}</td>
            <td className="px-3 py-2 text-right">{totals.output_tokens.toLocaleString()}</td>
            <td className="px-3 py-2 text-right">{totals.cache_read_tokens.toLocaleString()}</td>
            <td className="px-3 py-2 text-right">{fmtCost(totals.cost_usd)}</td>
            <td colSpan={4} />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
