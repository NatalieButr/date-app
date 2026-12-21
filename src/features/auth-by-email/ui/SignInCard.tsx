'use client';

import Link from 'next/link';

import { useSignInForm } from '../model/useAuthForms';
import { AuthCard } from './AuthCard';
import { AuthField } from './AuthField';

export function SignInCard() {
  const form = useSignInForm();

  return (
    <AuthCard
      title="Sign in"
      description="Enter your email and password to continue"
      submitLabel="Sign in"
      pendingLabel="Signing in…"
      isPending={form.isPending}
      serverError={form.serverError}
      onSubmit={form.handleSubmit}
    >
      <AuthField
        id="login-email"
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
        id="login-password"
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        value={form.values.password ?? ''}
        error={form.fieldErrors.password}
        onChange={(v) => form.setValue('password', v)}
      />
      <Link
        href="/forgot-password"
        className="text-muted-foreground hover:text-foreground self-end text-sm underline-offset-4 hover:underline"
      >
        Forgot password?
      </Link>
    </AuthCard>
  );
}
