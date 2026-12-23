'use client';

import { useForm } from '@/shared/lib/form/useForm';
import { Button } from '@/shared/ui/button';
import { FormField } from '@/shared/ui/form-field';
import { TextField } from '@/shared/ui/text-field';

import { BasicInfoSchema, type BasicInfo } from '../model/schemas';

interface BasicInfoFormProps {
  onSubmit: (info: BasicInfo) => void;
}

const GENDER_OPTIONS = ['Male', 'Female', 'Non-binary', 'Other'];
const LOOKING_FOR_OPTIONS = ['Men', 'Women', 'Everyone'];

export function BasicInfoForm({ onSubmit }: BasicInfoFormProps) {
  const form = useForm({
    schema: BasicInfoSchema,
    defaultValues: { name: '', age: undefined, gender: '', looking_for: [], city: '' },
    onSubmit: async (data) => {
      onSubmit(data);
      return null;
    },
  });

  const lookingFor = form.values.looking_for ?? [];

  return (
    <form onSubmit={form.handleSubmit} noValidate className="flex flex-col gap-5">
      <TextField
        id="basic-name"
        label="Your name"
        value={form.values.name ?? ''}
        error={form.fieldErrors.name}
        onChange={(e) => form.setValue('name', e.target.value)}
        placeholder="Alice"
        maxLength={60}
      />

      <TextField
        id="basic-age"
        label="Age"
        type="number"
        value={form.values.age ?? ''}
        error={form.fieldErrors.age}
        onChange={(e) => form.setValue('age', e.target.value === '' ? '' : Number(e.target.value))}
        placeholder="25"
        min={18}
        max={99}
      />

      <FormField label="Gender" error={form.fieldErrors.gender}>
        <div className="flex flex-wrap gap-2">
          {GENDER_OPTIONS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => form.setValue('gender', g)}
              aria-pressed={form.values.gender === g}
              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                form.values.gender === g
                  ? 'border-primary bg-primary text-primary-foreground shadow-[0_0_14px_-4px] shadow-primary'
                  : 'border-border bg-background hover:border-primary/50'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </FormField>

      <FormField label="Show me" error={form.fieldErrors.looking_for}>
        <div className="flex flex-wrap gap-2">
          {LOOKING_FOR_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              aria-pressed={lookingFor.includes(opt)}
              onClick={() => {
                const next = lookingFor.includes(opt)
                  ? lookingFor.filter((v) => v !== opt)
                  : [...lookingFor, opt];
                form.setValue('looking_for', next);
              }}
              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                lookingFor.includes(opt)
                  ? 'border-primary bg-primary text-primary-foreground shadow-[0_0_14px_-4px] shadow-primary'
                  : 'border-border bg-background hover:border-primary/50'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </FormField>

      <TextField
        id="basic-city"
        label="City"
        value={form.values.city ?? ''}
        error={form.fieldErrors.city}
        onChange={(e) => form.setValue('city', e.target.value)}
        placeholder="Warsaw"
        maxLength={80}
      />

      <Button type="submit" className="w-full">
        Continue
      </Button>
    </form>
  );
}
