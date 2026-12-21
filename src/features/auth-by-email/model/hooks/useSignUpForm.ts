'use client';

import { useForm } from '@/shared/lib/hooks/useForm';

import { signUp } from '../../server/actions';
import { SignUpFormSchema } from '../schemas';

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
