'use server';

import { initialActionResult, toFieldErrors, type ActionResult } from '@/lib/action-result';
import { getSessionToken } from '@/lib/auth/cookies';
import { requireUser } from '@/lib/auth/dal';
import { revalidateAccountData } from '@/lib/revalidation';

import { MAX_AVATAR_BYTES, detectImageExtension, removeAvatar, saveAvatar } from './avatar';
import { changePasswordSchema, updateProfileSchema } from './schemas';
import { changePassword, updateProfile } from './service';

function field(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  return typeof value === 'string' ? value : undefined;
}

export async function updateProfileAction(
  _previous: ActionResult = initialActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = updateProfileSchema.safeParse({
    name: field(formData, 'name'),
    bio: field(formData, 'bio'),
  });

  if (!parsed.success) {
    return {
      status: 'error',
      code: 'errors.invalidInput',
      fields: toFieldErrors(parsed.error),
    };
  }

  const result = await updateProfile(user.id, parsed.data);
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateAccountData();
  return { status: 'success' };
}

export async function changePasswordAction(
  _previous: ActionResult = initialActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = changePasswordSchema.safeParse({
    currentPassword: field(formData, 'currentPassword'),
    newPassword: field(formData, 'newPassword'),
    confirmPassword: field(formData, 'confirmPassword'),
  });

  if (!parsed.success) {
    return {
      status: 'error',
      code: 'errors.invalidInput',
      fields: toFieldErrors(parsed.error),
    };
  }

  const result = await changePassword(user.id, parsed.data, await getSessionToken());
  if (!result.ok) return { status: 'error', code: result.code };

  revalidateAccountData();
  return { status: 'success' };
}

export async function uploadAvatarAction(
  _previous: ActionResult = initialActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireUser();
  const file = formData.get('avatar');

  if (!(file instanceof File) || file.size === 0) {
    return { status: 'error', code: 'errors.avatarRequired' };
  }

  if (file.size > MAX_AVATAR_BYTES) {
    return { status: 'error', code: 'errors.avatarTooLarge' };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const extension = detectImageExtension(bytes);

  if (!extension) {
    return { status: 'error', code: 'errors.avatarInvalidType' };
  }

  try {
    await saveAvatar(user.id, bytes, extension);
  } catch (error) {
    console.error('Could not save avatar', error);
    return { status: 'error', code: 'errors.avatarSaveFailed' };
  }

  revalidateAccountData();
  return { status: 'success' };
}

export async function removeAvatarAction(): Promise<ActionResult> {
  const user = await requireUser();

  try {
    await removeAvatar(user.id);
  } catch (error) {
    console.error('Could not remove avatar', error);
    return { status: 'error', code: 'errors.avatarSaveFailed' };
  }

  revalidateAccountData();
  return { status: 'success' };
}
