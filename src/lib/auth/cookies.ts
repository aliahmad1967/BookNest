import 'server-only';

import { cookies } from 'next/headers';

import { SESSION_COOKIE, SESSION_TTL_SECONDS } from './constants';

export async function getSessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

export async function setSessionCookie(token: string): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    // BookNest is served over http on this machine. Set
    // BOOKNEST_SECURE_COOKIES=1 when putting it behind HTTPS.
    secure: process.env.BOOKNEST_SECURE_COOKIES === '1',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
