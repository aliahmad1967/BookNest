'use server';

import { Prisma } from '@prisma/client';
import { headers } from 'next/headers';
import { getLocale } from 'next-intl/server';

import { prisma } from '@/lib/db/prisma';
import { redirect } from '@/i18n/navigation';

import { clearSessionCookie, getSessionToken, setSessionCookie } from './cookies';
import { hashPassword, verifyDummyPassword, verifyPassword } from './password';
import { signInSchema, signUpSchema, toFieldErrors } from './schemas';
import { startSession, revokeSession } from './session-service';
import { signInThrottle } from './throttle';
import type { AuthState } from './types';

function formValue(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}

export async function signInAction(
  _previousState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = signInSchema.safeParse({
    email: formValue(formData, 'email'),
    password: formValue(formData, 'password'),
  });

  if (!parsed.success) {
    return { status: 'error', fields: toFieldErrors(parsed.error) };
  }

  const { email, password } = parsed.data;

  if (!signInThrottle.check(email).allowed) {
    return { status: 'error', code: 'errors.tooManyAttempts' };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true },
  });

  // Always spend bcrypt time, even for unknown emails.
  const passwordMatches = user
    ? await verifyPassword(password, user.passwordHash)
    : await verifyDummyPassword(password);

  if (!user || !passwordMatches) {
    signInThrottle.fail(email);
    return { status: 'error', code: 'errors.invalidCredentials' };
  }

  signInThrottle.reset(email);

  const token = await startSession(user.id, (await headers()).get('user-agent'));
  await setSessionCookie(token);

  redirect({ href: '/', locale: await getLocale() });

  // Unreachable after a redirect; present so the signature returns AuthState.
  return { status: 'idle' };
}

export async function signUpAction(
  _previousState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = signUpSchema.safeParse({
    name: formValue(formData, 'name'),
    email: formValue(formData, 'email'),
    password: formValue(formData, 'password'),
    confirmPassword: formValue(formData, 'confirmPassword'),
  });

  if (!parsed.success) {
    return { status: 'error', fields: toFieldErrors(parsed.error) };
  }

  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) {
    return { status: 'error', fields: { email: 'errors.emailTaken' } };
  }

  let user: { id: string };

  try {
    user = await prisma.user.create({
      data: { name, email, passwordHash: await hashPassword(password) },
      select: { id: true },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return { status: 'error', fields: { email: 'errors.emailTaken' } };
    }
    throw error;
  }

  const token = await startSession(user.id, (await headers()).get('user-agent'));
  await setSessionCookie(token);

  redirect({ href: '/', locale: await getLocale() });

  return { status: 'idle' };
}

export async function signOutAction(): Promise<void> {
  const token = await getSessionToken();

  try {
    if (token) await revokeSession(token);
  } catch (error) {
    console.error('Could not revoke session', error);
  }

  await clearSessionCookie();
  redirect({ href: '/sign-in', locale: await getLocale() });
}
