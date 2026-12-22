'use client';

import { useEffect, useRef, useState } from 'react';

import { MessageBubble, type Message } from '@/entities/message';
import { CoachButton } from '@/features/chat-coach';
import { IcebreakersButton } from '@/features/icebreakers';
import { SendMessageForm } from '@/features/send-message';
import { Skeleton } from '@/shared/ui/skeleton';

import { useChatMessages } from '../model/useChatMessages';

interface ChatWindowProps {
  matchId: string;
  viewerId: string;
  initialMessages: Message[];
  supabaseUrl: string;
  supabaseKey: string;
}

export function ChatWindow({
  matchId,
  viewerId,
  initialMessages,
  supabaseUrl,
  supabaseKey,
}: ChatWindowProps) {
  const { messages, loading, hasMore, loadMore, showPending, confirmSent } = useChatMessages({
    matchId,
    viewerId,
    initialMessages,
    supabaseUrl,
    supabaseKey,
  });
  const [inputValue, setInputValue] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const hasSentMessage = messages.some((m) => m.sender_id === viewerId);

  return (
    <div className="flex flex-col h-full">
      {hasMore && (
        <div className="px-4 pt-2">
          <button
            onClick={loadMore}
            disabled={loading}
            className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors mb-1"
          >
            {loading ? 'Loading…' : 'Load earlier messages'}
          </button>
          {loading && (
            <div className="flex flex-col gap-2 mb-2">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-8 w-1/2 self-end" />
            </div>
          )}
        </div>
      )}
      <div
        role="log"
        aria-label="Conversation"
        aria-live="polite"
        aria-busy={loading}
        className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-2 min-h-0"
      >
        {messages.length === 0 ? (
          <p className="text-center text-muted-foreground text-sm py-8">
            No messages yet. Say hello!
          </p>
        ) : (
          messages.map((m) => (
            <MessageBubble key={m.id} message={m} isOwn={m.sender_id === viewerId} />
          ))
        )}
        <div ref={bottomRef} />
      </div>
      <div className="border-t px-4 py-3 flex flex-col gap-2">
        {!hasSentMessage && <IcebreakersButton matchId={matchId} onSelect={setInputValue} />}
        {hasSentMessage && <CoachButton matchId={matchId} />}
        <SendMessageForm
          matchId={matchId}
          onOptimistic={showPending}
          onSent={confirmSent}
          value={inputValue}
          onValueChange={setInputValue}
        />
      </div>
    </div>
  );
}
