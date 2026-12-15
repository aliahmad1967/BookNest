import 'server-only';

import { hashSessionToken } from '@/lib/auth/tokens';
import { hashPassword, verifyPassword } from '@/lib/auth/password';
import { prisma } from '@/lib/db/prisma';

import type { ChangePasswordInput, UpdateProfileInput } from './schemas';

export type ServiceResult = { ok: true } | { ok: false; code: string };

export async function updateProfile(
  userId: string,
  input: UpdateProfileInput,
): Promise<ServiceResult> {
  await prisma.user.update({
    where: { id: userId },
    data: { name: input.name, bio: input.bio ?? null },
  });

  return { ok: true };
}

/**
 * Verifies the current password, stores the new hash, and revokes every other
 * session on this device. The session that made the change stays signed in.
 */
export async function changePassword(
  userId: string,
  input: ChangePasswordInput,
  currentToken: string | undefined,
): Promise<ServiceResult> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { passwordHash: true },
  });

  if (!user) return { ok: false, code: 'errors.userNotFound' };

  const matches = await verifyPassword(input.currentPassword, user.passwordHash);
  if (!matches) return { ok: false, code: 'errors.currentPasswordWrong' };

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: await hashPassword(input.newPassword) },
  });

  await prisma.session.deleteMany({
    where: {
      userId,
      ...(currentToken ? { tokenHash: { not: hashSessionToken(currentToken) } } : {}),
    },
  });

  return { ok: true };
}
