import { describe, expect, it } from 'vitest';

import type { Message } from '@/entities/message';

import { applyPending, makePending } from '../lib/applyPending';

const VIEWER = 'aaaaaaaa-0000-0000-0000-000000000001';
const OTHER = 'bbbbbbbb-0000-0000-0000-000000000002';

function makeMessage(overrides: Partial<Message> & { id: string }): Message {
  return {
    match_id: 'cccccccc-0000-0000-0000-000000000003',
    sender_id: VIEWER,
    body: 'hello',
    moderation: 'ok',
    mod_reason: null,
    created_at: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

describe('applyPending', () => {
  it('appends the pending message to the real log', () => {
    const real = [makeMessage({ id: 'real-1', body: 'earlier' })];
    const pending = makePending(real, makeMessage({ id: 'pending-1' }));
    expect(applyPending(real, pending).map((m) => m.id)).toEqual(['real-1', 'pending-1']);
  });

  it('shows the pending message in an empty log', () => {
    const pending = makePending([], makeMessage({ id: 'pending-1' }));
    expect(applyPending([], pending)).toHaveLength(1);
  });

  it('drops the pending message once the real one arrived first (Realtime before POST response)', () => {
    const pending = makePending([], makeMessage({ id: 'pending-1', body: 'hello' }));
    const real = [makeMessage({ id: 'real-1', body: 'hello' })];
    expect(applyPending(real, pending)).toBe(real);
  });

  it('does not drop it for an identical message that was already there before the send', () => {
    const before = [makeMessage({ id: 'real-1', body: 'hello' })];
    const pending = makePending(before, makeMessage({ id: 'pending-2', body: 'hello' }));
    expect(applyPending(before, pending).map((m) => m.id)).toEqual(['real-1', 'pending-2']);
  });

  it('drops the second pending only after the second real message arrives', () => {
    const first = makeMessage({ id: 'real-1', body: 'hello' });
    const pending = makePending([first], makeMessage({ id: 'pending-2', body: 'hello' }));
    const second = makeMessage({ id: 'real-2', body: 'hello' });
    expect(applyPending([first, second], pending)).toEqual([first, second]);
  });

  it('is not fooled by the same text from another sender', () => {
    const pending = makePending([], makeMessage({ id: 'pending-1', body: 'hello' }));
    const theirs = [makeMessage({ id: 'real-1', body: 'hello', sender_id: OTHER })];
    expect(applyPending(theirs, pending).map((m) => m.id)).toEqual(['real-1', 'pending-1']);
  });
});
