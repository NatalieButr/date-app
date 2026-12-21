'use client';

import { useCallback, useState } from 'react';

import type { WingmanDraft } from '@/features/wingman';

export function useSendDraft() {
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [sentIds, setSentIds] = useState<Set<string>>(new Set());
  const [errors, setErrors] = useState<Record<string, string>>({});

  const reset = useCallback(() => {
    setSentIds(new Set());
    setErrors({});
  }, []);

  const send = useCallback(async (draft: WingmanDraft) => {
    const setError = (message: string) =>
      setErrors((prev) => ({ ...prev, [draft.targetId]: message }));
    setSendingId(draft.targetId);
    setError('');
    try {
      const res = await fetch('/api/wingman/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetId: draft.targetId, text: draft.text }),
      });
      if (res.ok) {
        setSentIds((prev) => new Set([...prev, draft.targetId]));
      } else if (res.status === 404) {
        setError('No match yet — like their profile first!');
      } else {
        const data = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
        setError(data.error?.message ?? `Send failed (${res.status})`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Send failed');
    } finally {
      setSendingId(null);
    }
  }, []);

  return { sendingId, sentIds, errors, send, reset };
}
