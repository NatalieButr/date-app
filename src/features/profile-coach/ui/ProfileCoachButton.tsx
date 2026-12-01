'use client';

import { useState } from 'react';

import type { ProfileCoachEvent, ProfileSuggestionItem } from '../model/schemas';
import { applyCoachSuggestion } from '../server/applyCoachSuggestion';
import { SuggestionCard } from './SuggestionCard';
import { Button } from '@/shared/ui/button';
import { Skeleton } from '@/shared/ui/skeleton';

type CoachState = 'idle' | 'running' | 'done' | 'error';

export function ProfileCoachButton() {
  const [state, setState] = useState<CoachState>('idle');
  const [steps, setSteps] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<ProfileSuggestionItem[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  async function handleRun() {
    if (state === 'running') return;
    setState('running');
    setSteps([]);
    setSuggestions([]);
    setErrorMsg('');

    try {
      const res = await fetch('/api/profile-coach', { method: 'POST' });
      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
        setErrorMsg(data.error?.message ?? `Request failed (${res.status})`);
        setState('error');
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let done = false;

      while (!done) {
        const { done: streamDone, value } = await reader.read();
        if (streamDone) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const event = JSON.parse(line.slice(6).trim()) as ProfileCoachEvent;
            if (event.type === 'step') {
              setSteps((prev) => [...prev, event.label]);
            } else if (event.type === 'final') {
              setSuggestions(event.suggestions);
              setState('done');
              done = true;
            } else if (event.type === 'error') {
              setErrorMsg(event.message);
              setState('error');
              done = true;
            }
          } catch {
            // ignore malformed events
          }
        }
      }

      setState((prev) => (prev === 'running' ? 'done' : prev));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Connection error');
      setState('error');
    }
  }

  async function handleApply(item: ProfileSuggestionItem) {
    const result = await applyCoachSuggestion({ field: item.field, value: item.suggested });
    if (result.error) throw new Error(result.error);
  }

  return (
    <div className="mt-4 flex flex-col gap-4">
      <Button
        onClick={() => void handleRun()}
        disabled={state === 'running'}
        variant="outline"
        className="w-full"
        aria-label="Get profile coaching suggestions"
      >
        {state === 'running' ? 'Analyzing your profile…' : '✨ Coach my profile'}
      </Button>

      {state === 'running' && steps.length === 0 && (
        <div className="space-y-2">
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-4 w-40" />
        </div>
      )}

      {steps.length > 0 && (
        <ol className="space-y-1 text-sm text-muted-foreground" aria-label="Coach progress">
          {steps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
          {state === 'running' && <li className="animate-pulse">…</li>}
        </ol>
      )}

      {state === 'error' && (
        <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive" role="alert">
          {errorMsg}
        </p>
      )}

      {suggestions.length > 0 && (
        <section aria-label="Profile suggestions">
          <h2 className="mb-3 text-sm font-semibold">Suggested improvements</h2>
          <ul className="space-y-3">
            {suggestions.map((item, i) => (
              <SuggestionCard key={i} item={item} onApply={handleApply} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
