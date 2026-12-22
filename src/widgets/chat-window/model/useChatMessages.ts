'use client';

import { useEffect, useOptimistic, useState } from 'react';

import { subscribeToMatch, type Message } from '@/entities/message';

import { applyPending, makePending } from '../lib/applyPending';
import { applyRealtime } from '../lib/applyRealtime';
import { sortByCreated } from '../lib/sortByCreated';

const PAGE_SIZE = 50;

interface UseChatMessagesOptions {
  matchId: string;
  viewerId: string;
  initialMessages: Message[];
  supabaseUrl: string;
  supabaseKey: string;
}

/** Message log of one chat: Realtime, pagination and the optimistic bubble of a send in flight. */
export function useChatMessages({
  matchId,
  viewerId,
  initialMessages,
  supabaseUrl,
  supabaseKey,
}: UseChatMessagesOptions) {
  const [messages, setMessages] = useState<Message[]>(() => sortByCreated(initialMessages));
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialMessages.length === PAGE_SIZE);
  const [visible, addPending] = useOptimistic(messages, applyPending);

  useEffect(() => {
    return subscribeToMatch(supabaseUrl, supabaseKey, matchId, (incoming) => {
      setMessages((prev) => applyRealtime(prev, incoming));
    });
  }, [matchId, supabaseUrl, supabaseKey]);

  async function loadMore() {
    const oldest = messages[0];
    if (!oldest || loading) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/chat/${matchId}/messages?before=${oldest.id}&limit=${PAGE_SIZE}`,
      );
      if (!res.ok) return;
      // cast: the endpoint returns { messages: Message[] } (rows validated server-side)
      const data = (await res.json()) as { messages: Message[] };
      const older = sortByCreated(data.messages ?? []);
      setMessages((prev) => [...older, ...prev]);
      setHasMore(older.length === PAGE_SIZE);
    } finally {
      setLoading(false);
    }
  }

  /** Must run inside a transition/action: the bubble disappears when that action settles. */
  function showPending(body: string) {
    const message: Message = {
      id: `pending-${Date.now()}`,
      match_id: matchId,
      sender_id: viewerId,
      body,
      moderation: 'ok',
      mod_reason: null,
      created_at: new Date().toISOString(),
    };
    addPending(makePending(messages, message));
  }

  /** The server accepted the message: put the stored row into the log (deduped by id). */
  function confirmSent(message: Message) {
    setMessages((prev) => applyRealtime(prev, message));
  }

  return { messages: visible, loading, hasMore, loadMore, showPending, confirmSent };
}
