'use client';

import { TextField } from '@/shared/ui/text-field';

import { useSignUpForm } from '../model/hooks/useSignUpForm';
import { AuthCard } from './AuthCard';

export function SignUpCard() {
  const form = useSignUpForm();

  return (
    <AuthCard
      title="Create account"
      description="Sign up to get started"
      submitLabel="Sign up"
      pendingLabel="Creating account…"
      isPending={form.isPending}
      serverError={form.serverError}
      onSubmit={form.handleSubmit}
    >
      <TextField
        id="signup-email"
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={form.values.email ?? ''}
        error={form.fieldErrors.email}
        onChange={(e) => form.setValue('email', e.target.value)}
      />
      <TextField
        id="signup-password"
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        value={form.values.password ?? ''}
        error={form.fieldErrors.password}
        onChange={(e) => form.setValue('password', e.target.value)}
      />
      <TextField
        id="signup-confirm-password"
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        value={form.values.confirmPassword ?? ''}
        error={form.fieldErrors.confirmPassword}
        onChange={(e) => form.setValue('confirmPassword', e.target.value)}
      />
    </AuthCard>
  );
}
