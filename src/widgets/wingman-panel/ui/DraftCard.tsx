import type { WingmanDraft } from '@/features/wingman';
import { Button } from '@/shared/ui/button';

interface DraftCardProps {
  draft: WingmanDraft;
  sent: boolean;
  sending: boolean;
  error?: string;
  onSend: (draft: WingmanDraft) => void;
}

export function DraftCard({ draft, sent, sending, error, onSend }: DraftCardProps) {
  return (
    <li className="rounded-lg border bg-card p-3 text-sm shadow-sm">
      <p className="mb-2">{draft.text}</p>
      {error ? (
        <p className="mb-2 text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <Button
        size="sm"
        variant={sent ? 'secondary' : 'default'}
        disabled={sent || sending}
        onClick={() => onSend(draft)}
      >
        {sent ? 'Sent ✓' : sending ? 'Sending…' : 'Send'}
      </Button>
    </li>
  );
}
