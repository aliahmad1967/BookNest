import 'server-only';

import { revalidatePath } from 'next/cache';

/**
 * Every page that reads library, reading-session, goal, review, or list data.
 * All routes are dynamic, but revalidating keeps the current screen and its
 * siblings in sync immediately after a mutation.
 */
const DATA_PATHS = [
  '/[locale]',
  '/[locale]/discover',
  '/[locale]/discover/[slug]',
  '/[locale]/library',
  '/[locale]/reading',
  '/[locale]/goals',
  '/[locale]/reviews',
  '/[locale]/lists',
  '/[locale]/lists/[id]',
] as const;

export function revalidateReadingData(): void {
  for (const path of DATA_PATHS) {
    revalidatePath(path, 'page');
  }
}

/**
 * Profile and settings changes can alter the topbar (name, avatar), so the
 * authenticated layout is revalidated together with the account pages.
 */
export function revalidateAccountData(): void {
  revalidatePath('/[locale]', 'layout');
  revalidatePath('/[locale]/profile', 'page');
  revalidatePath('/[locale]/settings', 'page');
}
