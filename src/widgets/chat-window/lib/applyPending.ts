import type { Message } from '@/entities/message';

/** A not-yet-confirmed message plus how many identical own messages the log already held. */
export interface PendingMessage {
  message: Message;
  seen: number;
}

function sameOwnBody(a: Message, b: Message): boolean {
  return a.sender_id === b.sender_id && a.body === b.body;
}

export function makePending(real: Message[], message: Message): PendingMessage {
  return { message, seen: real.filter((m) => sameOwnBody(m, message)).length };
}

/**
 * Reducer for `useOptimistic`: shows the pending bubble on top of the real log.
 * If Realtime already delivered the real message (more identical own messages than
 * when the send started), the pending one is dropped so the bubble is never doubled.
 * (An identical message from the same user in another tab drops it early too; harmless, the
 * real message is added by `confirmSent`.)
 */
export function applyPending(state: Message[], pending: PendingMessage): Message[] {
  const now = state.filter((m) => sameOwnBody(m, pending.message)).length;
  return now > pending.seen ? state : [...state, pending.message];
}
