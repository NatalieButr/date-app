import { describe, expect, it } from 'vitest';

import { createSseStream, SSE_HEADERS } from '../createSseStream';

type Ev = { type: 'step'; label: string } | { type: 'error'; message: string };

async function readAll(stream: ReadableStream<Uint8Array>): Promise<string> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let out = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return out;
    out += decoder.decode(value, { stream: true });
  }
}

describe('createSseStream', () => {
  it('frames each event as a data line terminated by a blank line, in order', async () => {
    const stream = createSseStream<Ev>(
      async (send) => {
        send({ type: 'step', label: 'one' });
        send({ type: 'step', label: 'two' });
      },
      () => ({ type: 'error', message: 'unused' }),
    );
    expect(await readAll(stream)).toBe(
      'data: {"type":"step","label":"one"}\n\ndata: {"type":"step","label":"two"}\n\n',
    );
  });

  it('closes the stream when the handler finishes without events', async () => {
    const stream = createSseStream<Ev>(
      async () => {},
      () => ({ type: 'error', message: 'unused' }),
    );
    expect(await readAll(stream)).toBe('');
  });

  it('sends the event built by onError when the handler throws, then closes', async () => {
    const seen: unknown[] = [];
    const stream = createSseStream<Ev>(
      async (send) => {
        send({ type: 'step', label: 'before' });
        throw new Error('boom');
      },
      (err) => {
        seen.push(err);
        return { type: 'error', message: 'An unexpected error occurred' };
      },
    );
    expect(await readAll(stream)).toBe(
      'data: {"type":"step","label":"before"}\n\n' +
        'data: {"type":"error","message":"An unexpected error occurred"}\n\n',
    );
    expect(seen).toHaveLength(1);
    expect(seen[0]).toBeInstanceOf(Error);
  });

  it('exposes event-stream headers', () => {
    expect(SSE_HEADERS['Content-Type']).toBe('text/event-stream');
    expect(SSE_HEADERS['Cache-Control']).toBe('no-cache');
  });
});
