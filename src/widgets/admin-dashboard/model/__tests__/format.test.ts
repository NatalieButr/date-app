import { describe, expect, it } from 'vitest';

import { fmt, fmtCost, fmtInt, fmtPct, toDateInput } from '../format';

describe('fmtInt', () => {
  it('groups thousands with commas regardless of the runtime locale', () => {
    expect(fmtInt(1_234_567)).toBe('1,234,567');
    expect(fmtInt(1000)).toBe('1,000');
  });

  it('leaves small numbers and zero alone', () => {
    expect(fmtInt(0)).toBe('0');
    expect(fmtInt(999)).toBe('999');
  });
});

describe('other formatters', () => {
  it('formats decimals, cost, percent and dates', () => {
    expect(fmt(1.2345)).toBe('1.23');
    expect(fmt(1234.5, 0)).toBe('1235');
    expect(fmtCost(0.12345)).toBe('$0.1235');
    expect(fmtPct(0.1234)).toBe('12.3%');
    expect(toDateInput('2026-12-23T10:00:00.000Z')).toBe('2026-12-23');
  });
});
