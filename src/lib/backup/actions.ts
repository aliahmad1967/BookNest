'use server';

import { initialActionResult, type ActionResult } from '@/lib/action-result';
import { requireUser } from '@/lib/auth/dal';
import { revalidateAccountData, revalidateReadingData } from '@/lib/revalidation';

import { MAX_BACKUP_BYTES, restoreDatabaseBackup } from './service';

export async function restoreBackupAction(
  _previous: ActionResult = initialActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireUser();

  const file = formData.get('backup');

  if (!(file instanceof File) || file.size === 0) {
    return { status: 'error', code: 'errors.backupRequired' };
  }

  if (file.size > MAX_BACKUP_BYTES) {
    return { status: 'error', code: 'errors.backupTooLarge' };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const result = await restoreDatabaseBackup(bytes);

  if (!result.ok) return { status: 'error', code: result.code };

  revalidateReadingData();
  revalidateAccountData();
  return { status: 'success' };
}
