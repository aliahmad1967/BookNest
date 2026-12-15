'use server';

import { requireUser } from '@/lib/auth/dal';
import { initialActionResult, toFieldErrors, type ActionResult } from '@/lib/action-result';
import { revalidateReadingData } from '@/lib/revalidation';

import { addToLibrarySchema, libraryEntryIdSchema, updateLibraryStatusSchema } from './schemas';
import {
  addBookToLibrary,
  removeLibraryEntry,
  toggleLibraryFavorite,
  updateLibraryStatus,
} from './service';

function field(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  return typeof value === 'string' ? value : undefined;
}

export async function addToLibraryAction(
  _previous: ActionResult = initialActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = addToLibrarySchema.safeParse({
    bookId: field(formData, 'bookId'),
    status: field(formData, 'status'),
  });

  if (!parsed.success) {
    return {
      status: 'error',
      code: 'errors.invalidInput',
      fields: toFieldErrors(parsed.error),
    };
  }

  const result = await addBookToLibrary(user.id, parsed.data.bookId, parsed.data.status);
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  return { status: 'success' };
}

export async function quickAddToLibraryAction(bookId: string): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = addToLibrarySchema.safeParse({ bookId, status: 'wantToRead' });

  if (!parsed.success) {
    return { status: 'error', code: 'errors.invalidInput' };
  }

  const result = await addBookToLibrary(user.id, parsed.data.bookId, parsed.data.status);
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  return { status: 'success' };
}

export async function updateEntryStatusAction(input: {
  entryId: string;
  status: string;
}): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = updateLibraryStatusSchema.safeParse(input);

  if (!parsed.success) {
    return { status: 'error', code: 'errors.invalidInput' };
  }

  const result = await updateLibraryStatus(user.id, parsed.data.entryId, parsed.data.status);
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  return { status: 'success' };
}

export async function toggleFavoriteAction(entryId: string): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = libraryEntryIdSchema.safeParse({ entryId });

  if (!parsed.success) {
    return { status: 'error', code: 'errors.invalidInput' };
  }

  const result = await toggleLibraryFavorite(user.id, parsed.data.entryId);
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  return { status: 'success' };
}

export async function removeEntryAction(entryId: string): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = libraryEntryIdSchema.safeParse({ entryId });

  if (!parsed.success) {
    return { status: 'error', code: 'errors.invalidInput' };
  }

  const result = await removeLibraryEntry(user.id, parsed.data.entryId);
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  return { status: 'success' };
}
