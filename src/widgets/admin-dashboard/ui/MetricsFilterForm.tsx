import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';

interface MetricsFilterFormProps {
  from: string;
  to: string;
  loading: boolean;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
  onSubmit: () => void;
}

function DateField({
  id,
  label,
  value,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </label>
      <Input
        id={id}
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-40"
      />
    </div>
  );
}

export function MetricsFilterForm({
  from,
  to,
  loading,
  onFromChange,
  onToChange,
  onSubmit,
}: MetricsFilterFormProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="flex flex-wrap items-end gap-3"
    >
      <DateField id="from" label="From" value={from} disabled={loading} onChange={onFromChange} />
      <DateField id="to" label="To" value={to} disabled={loading} onChange={onToChange} />
      <Button type="submit" disabled={loading} size="sm">
        {loading ? 'Loading…' : 'Apply'}
      </Button>
    </form>
  );
}
