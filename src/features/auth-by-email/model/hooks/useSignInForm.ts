'use client';

import { useForm } from '@/shared/lib/hooks/useForm';

import { signIn } from '../../server/actions';
import { LoginSchema } from '../schemas';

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
