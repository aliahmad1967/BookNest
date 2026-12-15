'use server';

import { requireUser } from '@/lib/auth/dal';
import { type ActionResult, toFieldErrors } from '@/lib/action-result';
import { revalidateReadingData } from '@/lib/revalidation';

import { goalTargetSchema } from './schemas';
import { removeReadingGoal, saveReadingGoal } from './service';

function field(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  return typeof value === 'string' ? value : undefined;
}

export async function saveGoalAction(
  _previous: ActionResult = { status: 'idle' },
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = goalTargetSchema.safeParse({
    year: field(formData, 'year'),
    target: field(formData, 'target'),
  });

  if (!parsed.success) {
    return {
      status: 'error',
      code: 'errors.invalidInput',
      fields: toFieldErrors(parsed.error),
    };
  }

  const result = await saveReadingGoal(user.id, parsed.data.year, parsed.data.target);
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  return { status: 'success' };
}

export async function removeGoalAction(year: number): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = goalTargetSchema.pick({ year: true }).safeParse({ year });

  if (!parsed.success) {
    return { status: 'error', code: 'errors.invalidInput' };
  }

  const result = await removeReadingGoal(user.id, parsed.data.year);
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  return { status: 'success' };
}
