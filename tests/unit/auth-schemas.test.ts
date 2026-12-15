import { describe, expect, it } from 'vitest';

import { signInSchema, signUpSchema, toFieldErrors } from '@/lib/auth/schemas';

describe('sign-in schema', () => {
  it('normalises the email and trims surrounding spaces', () => {
    const result = signInSchema.safeParse({
      email: '  Demo@BookNest.App ',
      password: 'BookNest!2026',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe('demo@booknest.app');
    }
  });

  it('rejects malformed emails with a localisable message key', () => {
    const result = signInSchema.safeParse({ email: 'reader@', password: 'secret' });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('validation.emailInvalid');
    }
  });

  it('requires both fields', () => {
    const result = signInSchema.safeParse({ email: '', password: '' });

    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = toFieldErrors(result.error);
      expect(fields.email).toBe('validation.required');
      expect(fields.password).toBe('validation.required');
    }
  });
});

describe('sign-up schema', () => {
  it('accepts an Arabic name and a mixed password', () => {
    const result = signUpSchema.safeParse({
      name: '  قارئ جديد ',
      email: 'READER@booknest.test',
      password: 'كتاب2026',
      confirmPassword: 'كتاب2026',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe('قارئ جديد');
      expect(result.data.email).toBe('reader@booknest.test');
    }
  });

  it('rejects short names, weak passwords, and mismatched confirmation', () => {
    const result = signUpSchema.safeParse({
      name: 'ق',
      email: 'reader@booknest.test',
      password: 'abcdefgh',
      confirmPassword: 'different1',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = toFieldErrors(result.error);
      expect(fields.name).toBe('validation.nameLength');
      expect(fields.password).toBe('validation.passwordWeak');
      expect(fields.confirmPassword).toBe('validation.passwordMismatch');
    }
  });

  it('enforces the 72-byte bcrypt limit for ASCII and multibyte passwords', () => {
    const tooLongAscii = `a1${'x'.repeat(71)}`;
    // 40 Arabic characters are 80 UTF-8 bytes even though they are 40 chars.
    const tooLongArabic = `1${'كلمة'.repeat(10)}`;

    for (const password of [tooLongAscii, tooLongArabic]) {
      const result = signUpSchema.safeParse({
        name: 'Reader',
        email: 'reader@booknest.test',
        password,
        confirmPassword: password,
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(toFieldErrors(result.error).password).toBe('validation.passwordLength');
      }
    }
  });
});
