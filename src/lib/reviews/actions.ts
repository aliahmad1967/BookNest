'use server';

import { requireUser } from '@/lib/auth/dal';
import { initialActionResult, toFieldErrors, type ActionResult } from '@/lib/action-result';
import { revalidateReadingData } from '@/lib/revalidation';

import { reviewIdSchema, reviewSchema } from './schemas';
import { deleteReview, saveReview } from './service';

function field(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  return typeof value === 'string' ? value : undefined;
}

export async function saveReviewAction(
  _previous: ActionResult = initialActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = reviewSchema.safeParse({
    bookId: field(formData, 'bookId'),
    rating: field(formData, 'rating'),
    title: field(formData, 'title'),
    body: field(formData, 'body'),
  });

  if (!parsed.success) {
    return {
      status: 'error',
      code: 'errors.invalidInput',
      fields: toFieldErrors(parsed.error),
    };
  }

  const result = await saveReview(user.id, parsed.data);
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  return { status: 'success' };
}

export async function deleteReviewAction(reviewId: string): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = reviewIdSchema.safeParse({ reviewId });

  if (!parsed.success) {
    return { status: 'error', code: 'errors.invalidInput' };
  }

  const result = await deleteReview(user.id, parsed.data.reviewId);
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  return { status: 'success' };
}
