import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';

interface MetricsFilterFormProps {
  action: (formData: FormData) => void;
  /** Uncontrolled inputs: the last submitted range, which the form resets to after each action. */
  defaultFrom: string;
  defaultTo: string;
  loading: boolean;
}

interface DateFieldProps {
  id: string;
  label: string;
  defaultValue: string;
  disabled: boolean;
}

function DateField({ id, label, defaultValue, disabled }: DateFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </label>
      <Input
        id={id}
        name={id}
        type="date"
        defaultValue={defaultValue}
        disabled={disabled}
        className="w-40"
      />
    </div>
  );
}

export function MetricsFilterForm({
  action,
  defaultFrom,
  defaultTo,
  loading,
}: MetricsFilterFormProps) {
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <DateField id="from" label="From" defaultValue={defaultFrom} disabled={loading} />
      <DateField id="to" label="To" defaultValue={defaultTo} disabled={loading} />
      <Button type="submit" disabled={loading} size="sm">
        {loading ? 'Loading…' : 'Apply'}
      </Button>
    </form>
  );
}
