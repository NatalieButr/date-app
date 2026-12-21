import type { ComponentProps } from 'react';

import { FormField } from '@/shared/ui/form-field';
import { Input } from '@/shared/ui/input';

interface TextFieldProps extends Omit<ComponentProps<typeof Input>, 'id'> {
  id: string;
  label: string;
  error?: string | null;
}

/** Labelled input with an inline error: FormField + Input wired together (id, aria-invalid). */
export function TextField({ id, label, error, ...inputProps }: TextFieldProps) {
  return (
    <FormField id={id} label={label} error={error}>
      <Input {...inputProps} id={id} aria-invalid={Boolean(error)} />
    </FormField>
  );
}
