// Fixed locale: toLocaleString() without one differs between server and browser (hydration mismatch).
const INT_FORMAT = new Intl.NumberFormat('en-US');

export function fmtInt(n: number): string {
  return INT_FORMAT.format(n);
}

export function fmt(n: number, decimals = 2): string {
  return n.toFixed(decimals);
}

export function fmtCost(usd: number): string {
  return `$${usd.toFixed(4)}`;
}

export function fmtPct(rate: number): string {
  return `${(rate * 100).toFixed(1)}%`;
}

export function toDateInput(iso: string): string {
  return iso.slice(0, 10);
}
