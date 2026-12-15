import 'server-only';

import { cache } from 'react';
import { cookies } from 'next/headers';
import { getLocale } from 'next-intl/server';

import { redirect } from '@/i18n/navigation';

import { SESSION_COOKIE } from './constants';
import { resolveSessionUser } from './session-service';
import type { AuthUser } from './types';

async function readCurrentUser(): Promise<AuthUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return resolveSessionUser(token);
}

/**
 * Data Access Layer entry point. `cache` deduplicates the lookup across the
 * layout, page, and server components rendered in the same request.
 */
export const getCurrentUser = cache(readCurrentUser);

/**
 * Server-side authorization guard. Every protected layout or page must call
 * this (or `getCurrentUser`) rather than trusting the proxy's cookie check.
 */
export async function requireUser(): Promise<AuthUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect({ href: '/sign-in', locale: await getLocale() });
    // `redirect` throws at runtime; this keeps the type checker honest.
    throw new Error('Unauthenticated');
  }

  return user;
}
