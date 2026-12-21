'use client';

import { useForm } from '@/shared/lib/hooks/useForm';

import { signIn, signUp } from '../server/actions';
import { LoginSchema, SignUpFormSchema } from './schemas';

export function useSignInForm() {
  return useForm({
    schema: LoginSchema,
    defaultValues: { email: '', password: '' },
    onSubmit: async (data) => {
      const fd = new FormData();
      fd.set('email', data.email);
      fd.set('password', data.password);
      return signIn(null, fd);
    },
  });
}

export function useSignUpForm() {
  return useForm({
    schema: SignUpFormSchema,
    defaultValues: { email: '', password: '', confirmPassword: '' },
    onSubmit: async (data) => {
      // confirmPassword is validated client-side only — never sent to the server
      const fd = new FormData();
      fd.set('email', data.email);
      fd.set('password', data.password);
      return signUp(null, fd);
    },
  });
}
