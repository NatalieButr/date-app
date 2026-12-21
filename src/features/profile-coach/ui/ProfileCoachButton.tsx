'use client';

import { useSseStream } from '@/shared/lib/hooks/useSseStream';
import { Button } from '@/shared/ui/button';
import { Skeleton } from '@/shared/ui/skeleton';

import { ProfileCoachEventSchema, type ProfileSuggestionItem } from '../model/schemas';
import { applyCoachSuggestion } from '../server/applyCoachSuggestion';
import { SuggestionCard } from './SuggestionCard';

async function handleApply(item: ProfileSuggestionItem) {
  const result = await applyCoachSuggestion({ field: item.field, value: item.suggested });
  if (result.error) throw new Error(result.error);
}

export function ProfileCoachButton() {
  const { status, steps, final, error, start } = useSseStream(
    '/api/profile-coach',
    ProfileCoachEventSchema,
  );
  const running = status === 'running';
  const suggestions = final?.suggestions ?? [];

  return (
    <div className="mt-4 flex flex-col gap-4">
      <Button
        onClick={() => void start()}
        disabled={running}
        variant="outline"
        className="w-full"
        aria-label="Get profile coaching suggestions"
      >
        {running ? 'Analyzing your profile…' : '✨ Coach my profile'}
      </Button>

      {running && steps.length === 0 ? (
        <div className="space-y-2">
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-4 w-40" />
        </div>
      ) : null}

      {steps.length > 0 ? (
        <ol className="space-y-1 text-sm text-muted-foreground" aria-label="Coach progress">
          {steps.map((step, i) => (
            <li key={i}>{step.label}</li>
          ))}
          {running ? <li className="animate-pulse">…</li> : null}
        </ol>
      ) : null}

      {status === 'error' ? (
        <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      {suggestions.length > 0 ? (
        <section aria-label="Profile suggestions">
          <h2 className="mb-3 text-sm font-semibold">Suggested improvements</h2>
          <ul className="space-y-3">
            {suggestions.map((item, i) => (
              <SuggestionCard key={i} item={item} onApply={handleApply} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
