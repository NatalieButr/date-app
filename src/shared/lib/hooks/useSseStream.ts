'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ZodType } from 'zod';

export type SseStatus = 'idle' | 'running' | 'done' | 'error';

interface SseEventBase {
  type: string;
}

/** Splits a text buffer into complete `data: {...}` payloads and the unfinished remainder. */
export function splitSseBuffer(buffer: string): { payloads: string[]; rest: string } {
  const lines = buffer.split('\n');
  const rest = lines.pop() ?? '';
  const payloads = lines.filter((l) => l.startsWith('data: ')).map((l) => l.slice(6).trim());
  return { payloads, rest };
}

interface StartOptions {
  body?: unknown;
}

/**
 * POSTs to an SSE endpoint and exposes the `step` / `final` / `error` event protocol
 * (see WingmanEvent, ProfileCoachEvent). Every event is validated with `schema`;
 * malformed events are skipped. A new `start()` or unmount aborts the previous request.
 */
export function useSseStream<E extends SseEventBase>(url: string, schema: ZodType<E>) {
  const [status, setStatus] = useState<SseStatus>('idle');
  const [steps, setSteps] = useState<Extract<E, { type: 'step' }>[]>([]);
  const [final, setFinal] = useState<Extract<E, { type: 'final' }> | null>(null);
  const [error, setError] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const start = useCallback(
    async ({ body }: StartOptions = {}) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setStatus('running');
      setSteps([]);
      setFinal(null);
      setError('');

      const fail = (message: string) => {
        setError(message);
        setStatus('error');
      };

      try {
        const res = await fetch(url, {
          method: 'POST',
          signal: controller.signal,
          ...(body === undefined
            ? {}
            : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
        });

        if (!res.ok || !res.body) {
          const data = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
          fail(data.error?.message ?? `Request failed (${res.status})`);
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let finished = false;

        while (!finished) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const { payloads, rest } = splitSseBuffer(buffer);
          buffer = rest;

          for (const payload of payloads) {
            let json: unknown;
            try {
              json = JSON.parse(payload);
            } catch {
              continue;
            }
            const parsed = schema.safeParse(json);
            if (!parsed.success) continue;
            const event = parsed.data;
            // `as` below: TS cannot narrow a generic E by its `type` discriminant; the schema guarantees the shape.

            if (event.type === 'step') {
              setSteps((prev) => [...prev, event as Extract<E, { type: 'step' }>]);
            } else if (event.type === 'final') {
              setFinal(event as Extract<E, { type: 'final' }>);
              setStatus('done');
              finished = true;
            } else if (event.type === 'error') {
              fail((event as unknown as { message: string }).message);
              finished = true;
            }
          }
        }

        setStatus((prev) => (prev === 'running' ? 'done' : prev));
      } catch (err) {
        if (controller.signal.aborted) return;
        fail(err instanceof Error ? err.message : 'Connection error');
      }
    },
    [url, schema],
  );

  return { status, steps, final, error, start };
}
