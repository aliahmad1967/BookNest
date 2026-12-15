import { expect, test, type Page } from '@playwright/test';

/**
 * Phase 06 journeys: the dashboard analytics surface, the profile summary, and
 * the calendar/numeral preferences stored on the account. Preference changes
 * run on a throwaway reader so the shared demo settings are never altered.
 */

async function signUpFreshReader(page: Page) {
  const email = `phase06-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@booknest.test`;

  await page.goto('/en/sign-up');
  await page.getByLabel('Name', { exact: true }).fill('Phase Six Reader');
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill('BookNest123');
  await page.getByLabel('Confirm password', { exact: true }).fill('BookNest123');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/\/en\/?$/);
  return email;
}

test.describe('dashboard analytics and profile (demo reader)', () => {
  test('shows real totals, streaks, favourite genres, and quick add', async ({ page }) => {
    await page.goto('/en');

    const analytics = page.getByRole('region', { name: 'Reading analytics' });
    await expect(analytics).toBeVisible();
    await expect(analytics.getByText('Pages read', { exact: true })).toBeVisible();
    await expect(analytics.getByText('Reading sessions', { exact: true })).toBeVisible();
    await expect(analytics.getByText('987', { exact: true })).toBeVisible();
    await expect(analytics.getByText('960', { exact: true })).toBeVisible();
    await expect(analytics.getByText('24', { exact: true })).toBeVisible();

    await expect(page.getByText('Favourite genres', { exact: true })).toBeVisible();
    await expect(page.getByText('Reading activity', { exact: true })).toBeVisible();
    await expect(page.getByText(/Best month:/)).toBeVisible();

    const quickAdd = page.getByRole('link', { name: /Add a book/ });
    await expect(quickAdd).toHaveAttribute('href', /\/en\/discover$/);
    await quickAdd.click();
    await expect(page).toHaveURL(/\/en\/discover$/);
  });

  test('summarises statistics, genres, completed books, and preferences', async ({ page }) => {
    await page.goto('/en/profile');

    await expect(page.getByText('Reading statistics', { exact: true })).toBeVisible();
    await expect(page.getByText('Favourite genres', { exact: true })).toBeVisible();
    await expect(page.getByText('Completed books', { exact: true })).toBeVisible();
    await expect(page.getByText('Annual goal', { exact: true })).toBeVisible();
    await expect(page.getByText('Preferences', { exact: true })).toBeVisible();

    await expect(page.getByText('Pages read', { exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'View all completed books' })).toHaveAttribute(
      'href',
      /\/en\/library\?status=completed$/,
    );
    await expect(page.getByText('Interface language')).toBeVisible();
    await expect(page.getByText('Gregorian', { exact: true })).toBeVisible();
    await expect(page.getByText('Follow language', { exact: true })).toBeVisible();

    await expect(page.getByRole('link', { name: 'Manage preferences' })).toHaveAttribute(
      'href',
      /\/en\/settings$/,
    );
  });
});

test.describe('reading preferences', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('saves and restores the calendar and numeral choices', async ({ page }) => {
    await signUpFreshReader(page);
    await page.goto('/en/settings');

    await expect(page.getByText('Reading preferences', { exact: true })).toBeVisible();
    const hijri = page.getByRole('radio', { name: 'Hijri' });
    const western = page.getByRole('radio', { name: 'Follow language' });
    const arabicIndic = page.getByRole('radio', { name: 'Arabic-Indic (٠١٢)' });

    await expect(page.getByRole('radio', { name: 'Gregorian' })).toBeChecked();
    await expect(western).toBeChecked();

    await arabicIndic.check({ force: true });
    await hijri.check({ force: true });
    await page.getByRole('button', { name: 'Save preferences' }).click();

    await expect(page.getByText('Preferences saved.').first()).toBeVisible();
    await expect(arabicIndic).toBeChecked();
    await expect(hijri).toBeChecked();

    // The preview is server-rendered with the stored preferences.
    const preview = page.getByText('Preview', { exact: true }).locator('..');
    await expect(preview.getByText('١٬٢٣٤', { exact: true })).toBeVisible();
    await expect(preview.getByText(/AH/)).toBeVisible();

    // The dashboard renders numerals with the saved system.
    await page.goto('/en');
    await expect(page.getByText('٠', { exact: true }).first()).toBeVisible();

    // Persisted across a full reload.
    await page.goto('/en/settings');
    await expect(arabicIndic).toBeChecked();
    await expect(hijri).toBeChecked();

    await western.check({ force: true });
    await page.getByRole('radio', { name: 'Gregorian' }).check({ force: true });
    await page.getByRole('button', { name: 'Save preferences' }).click();
    await expect(page.getByText('Preferences saved.').first()).toBeVisible();
    await expect(page.getByText('1,234', { exact: true })).toBeVisible();
  });
});
