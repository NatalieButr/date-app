import 'server-only';

import { AsyncLocalStorage } from 'node:async_hooks';

/** One finished `structured()` call: how many model calls it took and whether the first was valid. */
export interface StructuredAttempt {
  attempts: 1 | 2;
  validFirstTry: boolean;
}

const sinkStorage = new AsyncLocalStorage<StructuredAttempt[]>();

/**
 * Collects a record for every `structured()` call made inside `fn` into `sink` (SPEC §F10:
 * "% valid JSON on first attempt"). Outside this scope nothing is recorded, so server code
 * keeps no shared state. The sink is filled even when `fn` throws.
 */
export function withStructuredAttemptSink<T>(
  sink: StructuredAttempt[],
  fn: () => Promise<T>,
): Promise<T> {
  return sinkStorage.run(sink, fn);
}

export function recordStructuredAttempt(record: StructuredAttempt): void {
  sinkStorage.getStore()?.push(record);
}
