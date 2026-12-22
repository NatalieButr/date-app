import { fmtCost } from '../model/format';

interface MetricsSummaryCardsProps {
  totalCostUsd: number;
  costPerUserDay: number;
  totalCalls: number;
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}

export function MetricsSummaryCards({
  totalCostUsd,
  costPerUserDay,
  totalCalls,
}: MetricsSummaryCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard label="Total cost" value={fmtCost(totalCostUsd)} />
      <StatCard label="Cost / user / day" value={fmtCost(costPerUserDay)} />
      <StatCard label="Total calls" value={totalCalls.toLocaleString()} />
    </div>
  );
}
