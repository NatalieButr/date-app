import { describe, expect, it } from 'vitest';

import { FeedQuerySchema } from '../model/schemas';

describe('FeedQuerySchema', () => {
  it('defaults the limit to 20 when it is missing', () => {
    expect(FeedQuerySchema.parse({}).limit).toBe(20);
  });

  it('coerces a query-string limit to a number', () => {
    expect(FeedQuerySchema.parse({ limit: '5' }).limit).toBe(5);
  });

  it.each([1, 50])('accepts the boundary limit %i', (limit) => {
    expect(FeedQuerySchema.parse({ limit }).limit).toBe(limit);
  });

  it.each([0, 51, -3])('rejects limit %i', (limit) => {
    expect(FeedQuerySchema.safeParse({ limit }).success).toBe(false);
  });

  it('rejects a fractional limit', () => {
    expect(FeedQuerySchema.safeParse({ limit: '2.5' }).success).toBe(false);
  });

  it('rejects a non-numeric limit', () => {
    expect(FeedQuerySchema.safeParse({ limit: 'many' }).success).toBe(false);
  });
});
