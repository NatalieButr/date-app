'use client';

import { useState, useTransition } from 'react';

import { MessageSchema, type Message } from '@/entities/message';

interface UseSendMessageOptions {
  matchId: string;
  /** Called at the start of the send (inside a transition) to show the pending bubble. */
  onOptimistic?: (body: string) => void;
  /** Called with the stored message once the server accepted it. */
  onSent?: (message: Message) => void;
}

/** POST of one chat message: pending state, error text, and the request itself. */
export function useSendMessage({ matchId, onOptimistic, onSent }: UseSendMessageOptions) {
  const [error, setError] = useState<string | null>(null);
  const [sending, startTransition] = useTransition();

  /** `onRejected` gets the body back so the caller can restore it in the input. */
  function send(body: string, onRejected: (body: string) => void) {
    setError(null);
    startTransition(async () => {
      onOptimistic?.(body);
      try {
        const res = await fetch(`/api/chat/${matchId}/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ body }),
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
          setError(data.error?.message ?? 'Failed to send message');
          onRejected(body);
          return;
        }
        // cast: only used to reach `message`, which MessageSchema then validates
        const payload = (await res.json()) as { message?: unknown };
        const parsed = MessageSchema.safeParse(payload.message);
        if (parsed.success) {
          onSent?.(parsed.data);
        } else {
          // stored on the server but we cannot show it from the response; Realtime may still deliver it
          setError(
            'Message sent, but it may not appear right away. Reload the chat if it is missing.',
          );
        }
      } catch {
        setError('Network error. Please try again.');
        onRejected(body);
      }
    });
  }

  return { sending, error, send };
}
