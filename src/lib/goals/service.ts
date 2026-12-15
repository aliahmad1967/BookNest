import 'server-only';

import { prisma } from '@/lib/db/prisma';

export type ServiceResult = { ok: true } | { ok: false; code: string };

/** Creates or updates the single yearly target, scoped to the signed-in user. */
export async function saveReadingGoal(
  userId: string,
  year: number,
  target: number,
): Promise<ServiceResult> {
  await prisma.readingGoal.upsert({
    where: { userId_year: { userId, year } },
    update: { target },
    create: { userId, year, target },
  });

  return { ok: true };
}

export async function removeReadingGoal(userId: string, year: number): Promise<ServiceResult> {
  await prisma.readingGoal.deleteMany({ where: { userId, year } });
  return { ok: true };
}
