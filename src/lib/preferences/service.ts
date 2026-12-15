import 'server-only';

import { prisma } from '@/lib/db/prisma';

import type { UpdatePreferencesInput } from './schemas';

export type PreferencesServiceResult = { ok: true } | { ok: false; code: string };

export async function updatePreferences(
  userId: string,
  input: UpdatePreferencesInput,
): Promise<PreferencesServiceResult> {
  await prisma.user.update({
    where: { id: userId },
    data: { calendar: input.calendar, numerals: input.numerals },
  });

  return { ok: true };
}
