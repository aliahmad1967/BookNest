'use server';

import { requireUser } from '@/lib/auth/dal';
import { type ActionResult, toFieldErrors } from '@/lib/action-result';
import { revalidateReadingData } from '@/lib/revalidation';

import { parseSessionDate, readingProgressSchema, readingSessionSchema } from './schemas';
import { logReadingSession, setEntryProgress } from './service';

function field(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  return typeof value === 'string' ? value : undefined;
}

export async function logSessionAction(
  _previous: ActionResult = { status: 'idle' },
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = readingSessionSchema.safeParse({
    entryId: field(formData, 'entryId'),
    pagesRead: field(formData, 'pagesRead'),
    minutes: field(formData, 'minutes'),
    date: field(formData, 'date'),
    note: field(formData, 'note'),
  });

  if (!parsed.success) {
    return {
      status: 'error',
      code: 'errors.invalidInput',
      fields: toFieldErrors(parsed.error),
    };
  }

  const date = parseSessionDate(parsed.data.date);
  if (!date) return { status: 'error', code: 'errors.dateInvalid' };

  const result = await logReadingSession(user.id, {
    entryId: parsed.data.entryId,
    pagesRead: parsed.data.pagesRead,
    minutes: parsed.data.minutes,
    note: parsed.data.note,
    date,
  });

  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  return { status: 'success' };
}

export async function updateProgressAction(
  _previous: ActionResult = { status: 'idle' },
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = readingProgressSchema.safeParse({
    entryId: field(formData, 'entryId'),
    currentPage: field(formData, 'currentPage'),
  });

  if (!parsed.success) {
    return {
      status: 'error',
      code: 'errors.invalidInput',
      fields: toFieldErrors(parsed.error),
    };
  }

  const result = await setEntryProgress(user.id, parsed.data.entryId, parsed.data.currentPage);

  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  return { status: 'success' };
}
