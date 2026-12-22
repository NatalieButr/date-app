import type { Message } from '@/entities/message';

/**
 * Pure state-update function for messages that arrive from outside the send flow
 * (Realtime delivery, or the POST response).
 *
 * An exact-id match returns `prev` unchanged: the same message reaches us twice
 * (POST response and Realtime), and the aria-live region must announce it only once.
 * Otherwise the message is appended.
 */
export function applyRealtime(prev: Message[], msg: Message): Message[] {
  if (prev.some((m) => m.id === msg.id)) return prev;
  return [...prev, msg];
}
