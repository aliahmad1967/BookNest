import { prisma } from '@/lib/db/prisma';
import { normalizeCalendar, normalizeNumerals } from '@/lib/preferences/options';

import { SESSION_MAX_TOKEN_LENGTH, SESSION_TTL_MS } from './constants';
import { generateSessionToken, hashSessionToken } from './tokens';
import type { AuthUser } from './types';

const userSelect = {
  id: true,
  name: true,
  email: true,
  avatarPath: true,
  bio: true,
  calendar: true,
  numerals: true,
  isDemo: true,
  createdAt: true,
} as const;

/**
 * Creates a session row and returns the raw token for the httpOnly cookie.
 * Expired sessions are swept opportunistically on each sign-in.
 */
export async function startSession(userId: string, userAgent?: string | null): Promise<string> {
  const token = generateSessionToken();
  const now = Date.now();

  await prisma.session.deleteMany({ where: { expiresAt: { lt: new Date(now) } } });
  await prisma.session.create({
    data: {
      tokenHash: hashSessionToken(token),
      userId,
      userAgent: userAgent?.slice(0, 512) ?? null,
      expiresAt: new Date(now + SESSION_TTL_MS),
    },
  });

  return token;
}

export async function resolveSessionUser(token: string): Promise<AuthUser | null> {
  if (!token || token.length > SESSION_MAX_TOKEN_LENGTH) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    select: {
      id: true,
      expiresAt: true,
      user: { select: userSelect },
    },
  });

  if (!session) return null;

  if (session.expiresAt.getTime() <= Date.now()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {
      // Another request may already have removed it.
    });
    return null;
  }

  return {
    ...session.user,
    calendar: normalizeCalendar(session.user.calendar),
    numerals: normalizeNumerals(session.user.numerals),
  };
}

export async function revokeSession(token: string): Promise<void> {
  if (!token) return;
  await prisma.session.deleteMany({
    where: { tokenHash: hashSessionToken(token) },
  });
}

export async function revokeAllSessions(userId: string): Promise<void> {
  await prisma.session.deleteMany({ where: { userId } });
}
