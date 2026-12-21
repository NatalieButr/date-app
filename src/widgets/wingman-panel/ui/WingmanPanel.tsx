'use client';

import { useState } from 'react';

import { WingmanEventSchema } from '@/features/wingman';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Skeleton } from '@/shared/ui/skeleton';
import { useSseStream } from '@/shared/lib/hooks/useSseStream';

import { useSendDraft } from '../model/useSendDraft';
import { DraftCard } from './DraftCard';

export function WingmanPanel() {
  const [query, setQuery] = useState('');
  const {
    status,
    steps,
    final: result,
    error,
    start,
  } = useSseStream('/api/wingman', WingmanEventSchema);
  const drafts = useSendDraft();
  const running = status === 'running';

  function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!query.trim() || running) return;
    drafts.reset();
    void start({ body: { query: query.trim() } });
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Find someone who loves hiking and suggest a date in Warsaw…"
          disabled={running}
          className="flex-1"
          aria-label="Wingman query"
        />
        <Button type="submit" disabled={!query.trim() || running}>
          {running ? 'Searching…' : 'Ask Wingman'}
        </Button>
      </form>

      {running && steps.length === 0 ? (
        <div className="space-y-2">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
      ) : null}

      {steps.length > 0 ? (
        <ol className="space-y-1 text-sm text-muted-foreground">
          {steps.map((step, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="font-mono text-xs text-primary">{step.tool}</span>
              <span>{step.label}</span>
            </li>
          ))}
          {running ? <li className="animate-pulse">…</li> : null}
        </ol>
      ) : null}

      {status === 'error' ? (
        <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      {result ? (
        <div className="space-y-6">
          <p className="text-sm">{result.text}</p>

          {result.profiles.length > 0 ? (
            <section aria-label="Suggested profiles">
              <h2 className="mb-3 text-sm font-semibold">Suggested profiles</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {result.profiles.map((profile) => (
                  <li key={profile.id} className="rounded-lg border bg-card p-3 text-sm shadow-sm">
                    <p className="font-medium">
                      {profile.name}, {profile.age}
                    </p>
                    <p className="text-muted-foreground">{profile.city}</p>
                    {profile.bio ? (
                      <p className="mt-1 line-clamp-2 text-muted-foreground">{profile.bio}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {result.drafts.length > 0 ? (
            <section aria-label="Message drafts">
              <h2 className="mb-3 text-sm font-semibold">Message drafts</h2>
              <ul className="space-y-3">
                {result.drafts.map((draft) => (
                  <DraftCard
                    key={draft.targetId}
                    draft={draft}
                    sent={drafts.sentIds.has(draft.targetId)}
                    sending={drafts.sendingId === draft.targetId}
                    error={drafts.errors[draft.targetId]}
                    onSend={(d) => void drafts.send(d)}
                  />
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
