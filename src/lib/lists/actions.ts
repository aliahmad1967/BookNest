'use server';

import { requireUser } from '@/lib/auth/dal';
import { initialActionResult, toFieldErrors, type ActionResult } from '@/lib/action-result';
import { revalidateReadingData } from '@/lib/revalidation';

import {
  addListItemSchema,
  createListSchema,
  listIdSchema,
  listItemIdSchema,
  moveListItemSchema,
  updateListSchema,
} from './schemas';
import {
  addBookToList,
  createReadingList,
  deleteReadingList,
  moveListItem,
  removeListItem,
  updateReadingList,
} from './service';

function field(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  return typeof value === 'string' ? value : undefined;
}

export async function createListAction(
  _previous: ActionResult = initialActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = createListSchema.safeParse({
    name: field(formData, 'name'),
    description: field(formData, 'description'),
  });

  if (!parsed.success) {
    return {
      status: 'error',
      code: 'errors.invalidInput',
      fields: toFieldErrors(parsed.error),
    };
  }

  const result = await createReadingList(user.id, parsed.data);
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  return { status: 'success' };
}

export async function updateListAction(
  _previous: ActionResult = initialActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = updateListSchema.safeParse({
    listId: field(formData, 'listId'),
    name: field(formData, 'name'),
    description: field(formData, 'description'),
  });

  if (!parsed.success) {
    return {
      status: 'error',
      code: 'errors.invalidInput',
      fields: toFieldErrors(parsed.error),
    };
  }

  const result = await updateReadingList(user.id, parsed.data);
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  return { status: 'success' };
}

export async function deleteListAction(listId: string): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = listIdSchema.safeParse({ listId });

  if (!parsed.success) {
    return { status: 'error', code: 'errors.invalidInput' };
  }

  const result = await deleteReadingList(user.id, parsed.data.listId);
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  return { status: 'success' };
}

export async function addListItemAction(
  _previous: ActionResult = initialActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = addListItemSchema.safeParse({
    listId: field(formData, 'listId'),
    bookId: field(formData, 'bookId'),
    note: field(formData, 'note'),
  });

  if (!parsed.success) {
    return {
      status: 'error',
      code: 'errors.invalidInput',
      fields: toFieldErrors(parsed.error),
    };
  }

  const result = await addBookToList(user.id, parsed.data);
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  return { status: 'success' };
}

export async function removeListItemAction(itemId: string): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = listItemIdSchema.safeParse({ itemId });

  if (!parsed.success) {
    return { status: 'error', code: 'errors.invalidInput' };
  }

  const result = await removeListItem(user.id, parsed.data.itemId);
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  return { status: 'success' };
}

export async function moveListItemAction(
  itemId: string,
  direction: 'up' | 'down',
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = moveListItemSchema.safeParse({ itemId, direction });

  if (!parsed.success) {
    return { status: 'error', code: 'errors.invalidInput' };
  }

  const result = await moveListItem(user.id, parsed.data.itemId, parsed.data.direction);
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  return { status: 'success' };
}
