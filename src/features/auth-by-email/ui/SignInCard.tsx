'use client';

import Link from 'next/link';

import { TextField } from '@/shared/ui/text-field';

import { useSignInForm } from '../model/hooks/useSignInForm';
import { AuthCard } from './AuthCard';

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
      <TextField
        id="login-email"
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
        id="login-password"
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        value={form.values.password ?? ''}
        error={form.fieldErrors.password}
        onChange={(e) => form.setValue('password', e.target.value)}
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
