import { z } from 'zod';

function optionalText(max: number, error: string) {
  return z.preprocess((value) => {
    if (typeof value !== 'string') return value ?? undefined;
    return value.trim() === '' ? undefined : value;
  }, z.string().trim().max(max, { error }).optional());
}

/** bcrypt only considers the first 72 bytes, not characters. */
function exceedsBcryptLimit(value: string): boolean {
  return new TextEncoder().encode(value).length > 72;
}

export const updateProfileSchema = z.object({
  name: z
    .string({ error: 'validation.nameLength' })
    .trim()
    .min(2, { error: 'validation.nameLength' })
    .max(80, { error: 'validation.nameLength' }),
  bio: optionalText(500, 'validation.bioLength'),
});

const passwordField = z
  .string({ error: 'validation.passwordRequired' })
  .min(1, { error: 'validation.passwordRequired' });

const newPasswordField = z
  .string({ error: 'validation.passwordRequired' })
  .min(8, { error: 'validation.passwordLength' })
  .refine((value) => !exceedsBcryptLimit(value), {
    error: 'validation.passwordLength',
  })
  .regex(/[\p{L}]/u, { error: 'validation.passwordWeak' })
  .regex(/\d/, { error: 'validation.passwordWeak' });

export const changePasswordSchema = z
  .object({
    currentPassword: passwordField,
    newPassword: newPasswordField,
    confirmPassword: z
      .string({ error: 'validation.passwordRequired' })
      .min(1, { error: 'validation.passwordRequired' }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    error: 'validation.passwordMismatch',
    path: ['confirmPassword'],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    error: 'validation.passwordUnchanged',
    path: ['newPassword'],
  });

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
