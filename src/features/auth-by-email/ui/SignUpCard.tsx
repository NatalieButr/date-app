'use client';

import { useSignUpForm } from '../model/useAuthForms';
import { AuthCard } from './AuthCard';
import { AuthField } from './AuthField';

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
      <AuthField
        id="signup-email"
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={form.values.email ?? ''}
        error={form.fieldErrors.email}
        onChange={(v) => form.setValue('email', v)}
      />
      <AuthField
        id="signup-password"
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        value={form.values.password ?? ''}
        error={form.fieldErrors.password}
        onChange={(v) => form.setValue('password', v)}
      />
      <AuthField
        id="signup-confirm-password"
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        value={form.values.confirmPassword ?? ''}
        error={form.fieldErrors.confirmPassword}
        onChange={(v) => form.setValue('confirmPassword', v)}
      />
    </AuthCard>
  );
}
