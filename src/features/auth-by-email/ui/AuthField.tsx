import { FormField } from '@/shared/ui/form-field';
import { Input } from '@/shared/ui/input';

interface Props {
  id: string;
  label: string;
  type: 'email' | 'password';
  autoComplete: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  name?: string;
  placeholder?: string;
}

export function AuthField({
  id,
  label,
  type,
  autoComplete,
  value,
  error,
  onChange,
  name,
  placeholder,
}: Props) {
  return (
    <FormField id={id} label={label} error={error}>
      <Input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
      />
    </FormField>
  );
}
