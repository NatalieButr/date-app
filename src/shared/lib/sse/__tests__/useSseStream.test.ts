import { describe, expect, it } from 'vitest';

import { splitSseBuffer } from '../useSseStream';

describe('splitSseBuffer', () => {
  it('returns complete data payloads and keeps the unfinished tail', () => {
    const { payloads, rest } = splitSseBuffer('data: {"a":1}\n\ndata: {"b":2}\n\ndata: {"c"');
    expect(payloads).toEqual(['{"a":1}', '{"b":2}']);
    expect(rest).toBe('data: {"c"');
  });

  it('ignores lines that are not data frames', () => {
    const { payloads } = splitSseBuffer(': keep-alive\nevent: x\ndata: {"ok":true}\n');
    expect(payloads).toEqual(['{"ok":true}']);
  });

  it('returns nothing for an empty buffer', () => {
    expect(splitSseBuffer('')).toEqual({ payloads: [], rest: '' });
  });

  it('completes a frame split across chunks', () => {
    const first = splitSseBuffer('data: {"type":"st');
    expect(first.payloads).toEqual([]);
    const second = splitSseBuffer(first.rest + 'ep"}\n');
    expect(second.payloads).toEqual(['{"type":"step"}']);
  });
});
