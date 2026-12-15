import { z } from 'zod';

import type { AuthField, AuthFieldErrors, AuthState } from './types';

const required = { error: 'validation.required' } as const;

const emailField = z
  .string(required)
  .trim()
  .min(1, required)
  .toLowerCase()
  .pipe(z.email({ error: 'validation.emailInvalid' }));

const passwordField = z.string(required).min(1, required);

/** bcrypt only considers the first 72 bytes, not characters. */
function exceedsBcryptLimit(value: string): boolean {
  return new TextEncoder().encode(value).length > 72;
}

export const signInSchema = z.object({
  email: emailField,
  password: passwordField,
});

export const signUpSchema = z
  .object({
    name: z
      .string(required)
      .trim()
      .min(2, { error: 'validation.nameLength' })
      .max(80, { error: 'validation.nameLength' }),
    email: emailField,
    password: z
      .string(required)
      .min(8, { error: 'validation.passwordLength' })
      .refine((value) => !exceedsBcryptLimit(value), {
        error: 'validation.passwordLength',
      })
      .regex(/[\p{L}]/u, { error: 'validation.passwordWeak' })
      .regex(/\d/, { error: 'validation.passwordWeak' }),
    confirmPassword: z.string(required).min(1, required),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: 'validation.passwordMismatch',
    path: ['confirmPassword'],
  });

export const initialAuthState: AuthState = { status: 'idle' };

const FIELDS: readonly AuthField[] = ['name', 'email', 'password', 'confirmPassword'];

export function toFieldErrors(error: z.ZodError): AuthFieldErrors {
  const fields: AuthFieldErrors = {};

  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && FIELDS.includes(key as AuthField)) {
      const field = key as AuthField;
      if (!fields[field]) fields[field] = issue.message;
    }
  }

  return fields;
}
