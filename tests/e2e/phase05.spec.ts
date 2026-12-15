import { readFile } from 'node:fs/promises';

import { expect, test, type Page } from '@playwright/test';

/**
 * Phase 05 journeys: reviews, reading lists, the profile (including avatar and
 * password), and the local backup/restore controls. Mutating tests sign up a
 * fresh reader so the seeded demo library is never changed.
 */

const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Z1ZkAAAAASUVORK5CYII=',
  'base64',
);

async function signUpFreshReader(page: Page) {
  const email = `phase05-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@booknest.test`;

  await page.goto('/en/sign-up');
  await page.getByLabel('Name', { exact: true }).fill('Phase Five Reader');
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill('BookNest123');
  await page.getByLabel('Confirm password', { exact: true }).fill('BookNest123');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/\/en\/?$/);
  return email;
}

test.describe('reviews, lists, profile, and backups', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('writes, edits, and deletes a review', async ({ page }) => {
    await signUpFreshReader(page);

    await page.goto('/en/discover/muqaddimah');
    await expect(page.getByText('You have not written a review for this book yet.')).toBeVisible();

    await page.getByRole('radio', { name: '4 stars' }).check({ force: true });
    await page.getByLabel('Review title').fill('A city in prose');
    await page.getByLabel('Review', { exact: true }).fill('Dense, generous, and worth the effort.');
    await page.getByRole('button', { name: 'Save review' }).click();

    await expect(page.getByText('Review saved.').first()).toBeVisible();
    await expect(
      page.locator('p', { hasText: 'Dense, generous, and worth the effort.' }).first(),
    ).toBeVisible();

    await page.goto('/en/reviews');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('My reviews');
    await expect(page.getByText('One review', { exact: true })).toBeVisible();
    await expect(page.getByText('Average 4 out of 5')).toBeVisible();

    await page.getByRole('button', { name: 'Edit' }).click();
    const editDialog = page.getByRole('dialog');
    await expect(editDialog.getByLabel('Review title')).toHaveValue('A city in prose');
    await expect(editDialog.getByLabel('Review', { exact: true })).toHaveValue(
      'Dense, generous, and worth the effort.',
    );
    await editDialog
      .getByLabel('Review', { exact: true })
      .fill('Dense and generous, and even better on a second reading.');
    await editDialog.getByRole('button', { name: 'Update review' }).click();
    await expect(page.getByText('Review saved.').first()).toBeVisible();
    const reviewCard = page.getByRole('listitem').filter({ hasText: 'The Muqaddimah' });
    await expect(
      reviewCard.getByText('Dense and generous, and even better on a second reading.'),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    const deleteDialog = page.getByRole('dialog');
    await expect(deleteDialog.getByText('Delete this review?')).toBeVisible();
    await deleteDialog.getByRole('button', { name: 'Delete', exact: true }).click();

    await expect(page.getByText('Review deleted.').first()).toBeVisible();
    await expect(page.getByText('No reviews yet')).toBeVisible();
  });

  test('builds, reorders, renames, and deletes a reading list', async ({ page }) => {
    await signUpFreshReader(page);

    await page.goto('/en/lists');
    await expect(page.getByText('No lists yet')).toBeVisible();

    await page.getByRole('button', { name: 'New list' }).click();
    const createDialog = page.getByRole('dialog');
    await createDialog.getByLabel('List name').fill('Summer 2026');
    await createDialog.getByLabel('Description').fill('Books for the long evenings.');
    await createDialog.getByRole('button', { name: 'New list' }).click();

    await expect(page.getByText('List created.').first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'Summer 2026' })).toBeVisible();

    await page.getByRole('link', { name: 'Summer 2026' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Summer 2026');
    await expect(page.getByText('This list is empty')).toBeVisible();

    const addFirst = page.locator('form').filter({ has: page.getByLabel('Book', { exact: true }) });
    await addFirst
      .getByLabel('Book', { exact: true })
      .selectOption({ label: 'The Old Man and the Sea — Ernest Hemingway' });
    await addFirst.getByLabel('Note').fill('A short one to start with.');
    await addFirst.getByRole('button', { name: 'Add book' }).click();
    await expect(page.getByText('Book added to the list.').first()).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 3, name: 'The Old Man and the Sea' }),
    ).toBeVisible();

    await addFirst
      .getByLabel('Book', { exact: true })
      .selectOption({ label: 'Men in the Sun — Ghassan Kanafani' });
    await addFirst.getByRole('button', { name: 'Add book' }).click();
    await expect(page.getByText('Book added to the list.').first()).toBeVisible();
    await expect(page.getByRole('heading', { level: 3, name: 'Men in the Sun' })).toBeVisible();

    const down = page.getByRole('button', { name: 'Move down' }).first();
    const moved = page.waitForResponse((response) => response.request().method() === 'POST');
    await down.click();
    await moved;
    await expect(page.getByRole('heading', { level: 3 }).first()).toHaveText('Men in the Sun');

    await page.getByRole('button', { name: 'Remove from list' }).first().click();
    const removeDialog = page.getByRole('dialog');
    await expect(removeDialog.getByText('Remove this book from the list?')).toBeVisible();
    await removeDialog.getByRole('button', { name: 'Remove from list' }).click();
    await expect(page.getByText('Book removed from the list.').first()).toBeVisible();

    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    const editDialog = page.getByRole('dialog');
    await editDialog.getByLabel('List name').fill('Summer 2026 — revised');
    await editDialog.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByText('List updated.').first()).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Summer 2026 — revised');

    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    const deleteDialog = page.getByRole('dialog');
    await expect(deleteDialog.getByText('Delete this list?')).toBeVisible();
    await deleteDialog.getByRole('button', { name: 'Delete', exact: true }).click();

    await expect(page.getByText('List deleted.').first()).toBeVisible();
    await expect(page).toHaveURL(/\/en\/lists$/);
    await expect(page.getByText('No lists yet')).toBeVisible();
  });

  test('edits the profile, uploads an avatar, and changes the password', async ({ page }) => {
    await signUpFreshReader(page);

    await page.goto('/en/profile');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Profile');

    await page.getByLabel('Name', { exact: true }).fill('Phase Five Reader Updated');
    await page.getByLabel('About you').fill('Reading Arabic novels and long histories.');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('Profile details saved.').first()).toBeVisible();

    await page.reload();
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Phase Five Reader Updated');
    await expect(
      page.getByText('Reading Arabic novels and long histories.', { exact: true }).first(),
    ).toBeVisible();

    await page.getByLabel('Profile photo').setInputFiles({
      name: 'avatar.png',
      mimeType: 'image/png',
      buffer: PNG_1X1,
    });
    await page.getByRole('button', { name: 'Upload photo' }).click();
    await expect(page.getByText('Profile photo updated.').first()).toBeVisible();

    const avatar = page.locator('img[src^="/api/files/avatars/"]').first();
    await expect(avatar).toBeVisible();
    await expect(avatar).toHaveAttribute('src', /^\/api\/files\/avatars\/.+\.png$/);

    await page.getByRole('button', { name: 'Remove photo' }).click();
    await expect(page.getByText('Profile photo removed.').first()).toBeVisible();
    await expect(page.locator('img[src^="/api/files/avatars/"]')).toHaveCount(0);

    await page.getByLabel('Current password', { exact: true }).fill('BookNest123');
    await page.getByLabel('New password', { exact: true }).fill('BookNest456');
    await page.getByLabel('Confirm new password', { exact: true }).fill('BookNest456');
    await page.getByRole('button', { name: 'Change password' }).click();
    await expect(page.getByText('Password changed.').first()).toBeVisible();

    await expect(
      page.getByText(
        'Your current session stays open; other sessions on this device will be signed out.',
      ),
    ).toBeVisible();
  });

  test('downloads a backup and restores it', async ({ page }) => {
    await signUpFreshReader(page);

    await page.goto('/en/settings');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Settings');

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Download backup' }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/^booknest-backup-\d{8}-\d{6}\.db$/);
    const filePath = await download.path();
    expect(filePath).not.toBeNull();

    const bytes = await readFile(filePath!);
    expect(bytes.subarray(0, 16).toString('latin1')).toBe('SQLite format 3\0');

    await page.getByLabel('Backup file').setInputFiles({
      name: 'booknest-backup.db',
      mimeType: 'application/vnd.sqlite3',
      buffer: bytes,
    });

    const restore = page.getByRole('button', { name: 'Restore', exact: true });
    await expect(restore).toBeDisabled();
    await page.getByRole('checkbox').check();
    await expect(restore).toBeEnabled();
    await restore.click();

    await expect(page.getByText('Restore complete. The page will reload.').first()).toBeVisible();
    await page.waitForTimeout(2500);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Settings');
  });
});
