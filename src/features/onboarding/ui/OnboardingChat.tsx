'use client';

import { useEffect, useRef } from 'react';

import { Button } from '@/shared/ui/button';
import { Skeleton } from '@/shared/ui/skeleton';
import { Textarea } from '@/shared/ui/textarea';

import { useOnboardingChat } from '../model/useOnboardingChat';
import type { BasicInfo, ChatMessage } from '../model/schemas';
import { ChatBubble } from './ChatBubble';

interface OnboardingChatProps {
  messages: ChatMessage[];
  onMessagesChange: (msgs: ChatMessage[]) => void;
  onDone: (finalMessages: ChatMessage[]) => void;
  basicInfo?: BasicInfo;
  disabled?: boolean;
}

export function OnboardingChat({
  messages,
  onMessagesChange,
  onDone,
  basicInfo,
  disabled,
}: OnboardingChatProps) {
  const { input, setInput, streaming, error, sendMessage, handleKeyDown } = useOnboardingChat({
    messages,
    onMessagesChange,
    basicInfo,
    disabled,
  });
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streaming]);

  const userMsgCount = messages.filter((m) => m.role === 'user').length;
  const canFinish = userMsgCount >= 6 && !streaming;

  return (
    <div className="flex flex-col gap-4">
      <div
        role="log"
        aria-label="Conversation"
        aria-live="polite"
        aria-busy={streaming}
        className="flex flex-col gap-3 max-h-96 overflow-y-auto pr-1"
      >
        {messages.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            Starting your onboarding chat...
          </p>
        ) : null}
        {messages.map((msg, i) => (
          <ChatBubble key={i} message={msg} />
        ))}
        {streaming && messages[messages.length - 1]?.role === 'user' ? (
          <div className="flex justify-start">
            <Skeleton className="h-9 w-32 rounded-2xl" />
          </div>
        ) : null}
        <div ref={bottomRef} />
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <Textarea
        value={input}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type a message… (Enter to send)"
        aria-label="Your message"
        className="min-h-20 resize-none"
        disabled={streaming || disabled}
      />

      <div className="flex gap-3">
        <Button
          onClick={() => void sendMessage()}
          disabled={!input.trim() || streaming || disabled}
          className="flex-1"
        >
          {streaming ? 'Sending…' : 'Send'}
        </Button>
        {canFinish ? (
          <Button variant="outline" onClick={() => onDone(messages)}>
            Done — extract my profile
          </Button>
        ) : null}
      </div>
    </div>
  );
}
