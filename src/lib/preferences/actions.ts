'use server';

import { initialActionResult, toFieldErrors, type ActionResult } from '@/lib/action-result';
import { requireUser } from '@/lib/auth/dal';
import { revalidateAccountData } from '@/lib/revalidation';

import { updatePreferencesSchema } from './schemas';
import { updatePreferences } from './service';

function field(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  return typeof value === 'string' ? value : undefined;
}

export async function updatePreferencesAction(
  _previous: ActionResult = initialActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = updatePreferencesSchema.safeParse({
    calendar: field(formData, 'calendar'),
    numerals: field(formData, 'numerals'),
  });

  if (!parsed.success) {
    return {
      status: 'error',
      code: 'errors.invalidInput',
      fields: toFieldErrors(parsed.error),
    };
  }

  const result = await updatePreferences(user.id, parsed.data);
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateAccountData();
  return { status: 'success' };
}
