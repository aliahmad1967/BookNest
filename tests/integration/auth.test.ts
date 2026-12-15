import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { SESSION_TTL_MS } from '@/lib/auth/constants';
import { hashPassword, verifyPassword } from '@/lib/auth/password';
import {
  resolveSessionUser,
  revokeAllSessions,
  revokeSession,
  startSession,
} from '@/lib/auth/session-service';
import { generateSessionToken, hashSessionToken } from '@/lib/auth/tokens';
import { prisma } from '@/lib/db/prisma';

const email = `auth-test-${Date.now()}@booknest.test`;
const password = 'BookNest!2026';
let userId: string;

describe('local authentication sessions', () => {
  beforeAll(async () => {
    const user = await prisma.user.create({
      data: {
        name: 'Auth Test Reader',
        email,
        passwordHash: await hashPassword(password),
      },
      select: { id: true },
    });
    userId = user.id;
  });

  beforeEach(async () => {
    await prisma.session.deleteMany({ where: { userId } });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: userId } });
    await prisma.$disconnect();
  });

  it('stores the password as a verifiable bcrypt hash', async () => {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

    expect(user.passwordHash).not.toContain(password);
    await expect(verifyPassword(password, user.passwordHash)).resolves.toBe(true);
    await expect(verifyPassword('wrong-password', user.passwordHash)).resolves.toBe(false);
  });

  it('creates a session that resolves to the signed-in user', async () => {
    const before = Date.now();
    const token = await startSession(userId, 'vitest-agent');

    const stored = await prisma.session.findFirstOrThrow({ where: { userId } });
    expect(stored.tokenHash).toBe(hashSessionToken(token));
    expect(stored.tokenHash).not.toBe(token);
    expect(stored.userAgent).toBe('vitest-agent');
    expect(stored.expiresAt.getTime()).toBeGreaterThan(before + SESSION_TTL_MS - 5_000);

    const user = await resolveSessionUser(token);
    expect(user).not.toBeNull();
    expect(user?.id).toBe(userId);
    expect(user?.email).toBe(email);
    expect(user?.isDemo).toBe(false);
  });

  it('rejects unknown and oversized tokens', async () => {
    await expect(resolveSessionUser(generateSessionToken())).resolves.toBeNull();
    await expect(resolveSessionUser('x'.repeat(129))).resolves.toBeNull();
    await expect(resolveSessionUser('')).resolves.toBeNull();
  });

  it('removes expired sessions instead of accepting them', async () => {
    const token = generateSessionToken();
    const stored = await prisma.session.create({
      data: {
        tokenHash: hashSessionToken(token),
        userId,
        expiresAt: new Date(Date.now() - 1_000),
      },
      select: { id: true },
    });

    await expect(resolveSessionUser(token)).resolves.toBeNull();
    await expect(prisma.session.findUnique({ where: { id: stored.id } })).resolves.toBeNull();
  });

  it('revokes a single session on sign-out', async () => {
    const token = await startSession(userId);
    const otherToken = await startSession(userId);

    await revokeSession(token);

    await expect(resolveSessionUser(token)).resolves.toBeNull();
    await expect(resolveSessionUser(otherToken)).resolves.not.toBeNull();
  });

  it('revokes every session for an account', async () => {
    const tokens = await Promise.all([startSession(userId), startSession(userId)]);

    await revokeAllSessions(userId);

    for (const token of tokens) {
      await expect(resolveSessionUser(token)).resolves.toBeNull();
    }
    await expect(prisma.session.count({ where: { userId } })).resolves.toBe(0);
  });
});
