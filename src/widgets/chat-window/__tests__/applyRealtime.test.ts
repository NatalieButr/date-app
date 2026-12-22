import { describe, expect, it } from 'vitest';

import type { Message } from '@/entities/message';

import { applyRealtime } from '../lib/applyRealtime';

// id fields intentionally use non-UUID strings for test brevity; Message schema is not validated here.
function makeMessage(overrides: Partial<Message> & { id: string }): Message {
  return {
    match_id: 'cccccccc-0000-0000-0000-000000000003',
    sender_id: 'bbbbbbbb-0000-0000-0000-000000000002',
    body: 'hello',
    moderation: 'ok',
    mod_reason: null,
    created_at: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

describe('applyRealtime', () => {
  it('appends a new message', () => {
    const next = applyRealtime([], makeMessage({ id: 'real-1' }));
    expect(next.map((m) => m.id)).toEqual(['real-1']);
  });

  it('ignores an exact-id duplicate (POST response and Realtime carry the same row)', () => {
    const existing = makeMessage({ id: 'real-1' });
    const prev = [existing];
    expect(applyRealtime(prev, existing)).toBe(prev); // same reference — no update
  });

  it('keeps messages with the same body but different ids', () => {
    const prev = [makeMessage({ id: 'real-1', body: 'hi' })];
    const next = applyRealtime(prev, makeMessage({ id: 'real-2', body: 'hi' }));
    expect(next.map((m) => m.id)).toEqual(['real-1', 'real-2']);
  });
});
