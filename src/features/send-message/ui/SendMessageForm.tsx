'use client';

import { useEffect, useRef, useState } from 'react';

import type { Message } from '@/entities/message';
import { Button } from '@/shared/ui/button';
import { Textarea } from '@/shared/ui/textarea';

import { useSendMessage } from '../model/useSendMessage';

interface SendMessageFormProps {
  matchId: string;
  /** Show the pending bubble; runs inside a transition and is rolled back if the send fails. */
  onOptimistic?: (body: string) => void;
  /** The server stored the message. */
  onSent?: (message: Message) => void;
  /** When provided, the input becomes controlled by the parent. */
  value?: string;
  onValueChange?: (v: string) => void;
}

export function SendMessageForm({
  matchId,
  onOptimistic,
  onSent,
  value: externalValue,
  onValueChange,
}: SendMessageFormProps) {
  const [internalValue, setInternalValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const wasSending = useRef(false);
  const { sending, error, send } = useSendMessage({ matchId, onOptimistic, onSent });

  const isControlled = externalValue !== undefined;
  const value = isControlled ? externalValue : internalValue;

  function setValue(v: string) {
    if (isControlled) {
      onValueChange?.(v);
    } else {
      setInternalValue(v);
    }
  }

  // the textarea is disabled while sending, so focus returns once the send settles
  useEffect(() => {
    if (wasSending.current && !sending) textareaRef.current?.focus();
    wasSending.current = sending;
  }, [sending]);

  function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault();
    const body = value.trim();
    if (!body || sending) return;
    setValue('');
    send(body, setValue);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex items-end gap-2">
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message… (Enter to send)"
          aria-label="Message"
          rows={1}
          className="min-h-[40px] max-h-32 resize-none"
          disabled={sending}
        />
        <Button
          type="submit"
          disabled={!value.trim() || sending}
          size="sm"
          aria-label={sending ? 'Sending message' : undefined}
        >
          {sending ? '…' : 'Send'}
        </Button>
      </div>
    </form>
  );
}
