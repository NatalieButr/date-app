'use client';

import { useState } from 'react';

import { Button } from '@/shared/ui/button';

import type { ProfileSuggestionItem } from '../model/schemas';

interface SuggestionCardProps {
  item: ProfileSuggestionItem;
  onApply: (item: ProfileSuggestionItem) => Promise<void>;
}

export function SuggestionCard({ item, onApply }: SuggestionCardProps) {
  const [state, setState] = useState<'idle' | 'applying' | 'applied' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleApply() {
    setState('applying');
    setErrorMsg('');
    try {
      await onApply(item);
      setState('applied');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Apply failed');
      setState('error');
    }
  }

  return (
    <li className="rounded-lg border bg-card p-4 text-sm shadow-sm">
      <p className="mb-1 font-medium capitalize">{item.field.replaceAll('_', ' ')}</p>
      <p className="mb-1 text-muted-foreground line-through">{item.current}</p>
      <p className="mb-2">{item.suggested}</p>
      <p className="mb-3 text-xs text-muted-foreground">{item.reason}</p>
      {errorMsg && (
        <p className="mb-2 text-xs text-destructive" role="alert">
          {errorMsg}
        </p>
      )}
      <Button
        size="sm"
        variant={state === 'applied' ? 'secondary' : 'default'}
        disabled={state === 'applying' || state === 'applied'}
        onClick={() => void handleApply()}
        aria-label={`Apply suggestion for ${item.field}`}
      >
        {state === 'applied' ? 'Applied ✓' : state === 'applying' ? 'Applying…' : 'Apply'}
      </Button>
    </li>
  );
}
