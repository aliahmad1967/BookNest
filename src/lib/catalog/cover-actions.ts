'use server';

import { requireUser } from '@/lib/auth/dal';
import { initialActionResult, type ActionResult } from '@/lib/action-result';
import { revalidateReadingData } from '@/lib/revalidation';
import { detectImageExtension, MAX_IMAGE_BYTES, removeBookCover, saveBookCover } from './covers';

function field(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  return typeof value === 'string' ? value : undefined;
}

export async function uploadBookCoverAction(
  _previous: ActionResult = initialActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireUser();
  const bookId = field(formData, 'bookId');
  const file = formData.get('cover');

  if (!bookId) return { status: 'error', code: 'errors.bookRequired' };
  if (!(file instanceof File) || file.size === 0)
    return { status: 'error', code: 'errors.coverRequired' };
  if (file.size > MAX_IMAGE_BYTES) return { status: 'error', code: 'errors.coverTooLarge' };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const extension = detectImageExtension(bytes);
  if (!extension) return { status: 'error', code: 'errors.coverInvalidType' };

  try {
    await saveBookCover(bookId, bytes, extension);
  } catch (error) {
    console.error('Could not save book cover', error);
    return { status: 'error', code: 'errors.coverSaveFailed' };
  }

  revalidateReadingData();
  return { status: 'success' };
}

export async function removeBookCoverAction(bookId: string): Promise<ActionResult> {
  await requireUser();
  if (!bookId) return { status: 'error', code: 'errors.bookRequired' };
  try {
    await removeBookCover(bookId);
  } catch (error) {
    console.error('Could not remove book cover', error);
    return { status: 'error', code: 'errors.coverSaveFailed' };
  }
  revalidateReadingData();
  return { status: 'success' };
}
