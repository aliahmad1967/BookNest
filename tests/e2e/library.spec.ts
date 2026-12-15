import { expect, test, type Page } from '@playwright/test';

/**
 * Phase 04 journeys: discovery, the library shelves, the reading tracker, and
 * the annual goal. Mutating tests start from a brand-new account so the seeded
 * demo library stays intact for the read-only assertions.
 */

async function signUpFreshReader(page: Page) {
  const email = `phase04-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@booknest.test`;

  await page.goto('/ar/sign-up');
  await page.getByLabel('الاسم').fill('قارئ المرحلة الرابعة');
  await page.getByLabel('البريد الإلكتروني').fill(email);
  await page.getByLabel('كلمة المرور', { exact: true }).fill('BookNest123');
  await page.getByLabel('تأكيد كلمة المرور').fill('BookNest123');
  await page.getByRole('button', { name: 'إنشاء الحساب' }).click();

  await expect(page).toHaveURL(/\/ar\/?$/);
  return email;
}

test.describe('discovery and library (demo reader)', () => {
  test('filters the catalogue by category, language, and search', async ({ page }) => {
    await page.goto('/en/discover');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Discover books');
    await expect(page.getByText('10 books', { exact: true })).toBeVisible();

    await page.getByLabel('Category').selectOption('novels');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page).toHaveURL(/category=novels/);
    await expect(page.getByText('6 books', { exact: true })).toBeVisible();

    await page.getByLabel('Language').selectOption('en');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page).toHaveURL(/language=en/);
    await expect(page.getByText('2 books', { exact: true })).toBeVisible();

    await page.getByLabel('Search').fill('Hemingway');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page).toHaveURL(/q=Hemingway/);
    await expect(page.getByText('1 book', { exact: true })).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 3, name: 'The Old Man and the Sea' }),
    ).toBeVisible();

    await page.getByRole('link', { name: 'Reset' }).click();
    await expect(page).toHaveURL(/\/en\/discover$/);
    await expect(page.getByText('10 books', { exact: true })).toBeVisible();
  });

  test('opens a book detail with edition data, progress, and sessions', async ({ page }) => {
    await page.goto('/en/discover/muqaddimah');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Muqaddimah');
    await expect(page.getByText('Ibn Khaldun', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('In your library', { exact: true })).toBeVisible();
    await expect(page.getByText('214 of 680 pages')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Continue in the reading tracker' })).toBeVisible();

    await expect(page.getByText('Your recent sessions', { exact: true })).toBeVisible();
    await expect(page.getByText('26 pages')).toBeVisible();

    await page.getByRole('link', { name: 'View in my library' }).click();
    await expect(page).toHaveURL(/\/en\/library$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('My library');
  });

  test('shows real dashboard figures and the annual goal', async ({ page }) => {
    await page.goto('/en');

    await expect(page.getByRole('heading', { level: 1 })).toContainText('قارئ تجريبي');

    const stat = (label: string) =>
      page.locator('[data-slot="card"]').filter({ hasText: label }).first();

    await expect(stat('Books finished').getByText('3', { exact: true })).toBeVisible();
    await expect(stat('Currently reading').getByText('2', { exact: true })).toBeVisible();
    await expect(stat('Want to read').getByText('4', { exact: true })).toBeVisible();
    await expect(stat('Read this year').getByText('3', { exact: true })).toBeVisible();

    await expect(page.getByText('The Muqaddimah').first()).toBeVisible();
    await expect(page.getByText('Sapiens: A Brief History of Humankind').first()).toBeVisible();
    await expect(page.getByText('3 of 24 books')).toBeVisible();
    await expect(
      page.getByText('Pages read in the last twelve months', { exact: false }),
    ).toBeVisible();
  });
});

test.describe('a new reader journey', () => {
  // Start without the demo session so /sign-up is reachable and the journey
  // writes into a brand-new account instead of the seeded demo library.
  test.use({ storageState: { cookies: [], origins: [] } });

  test('adds a book, tracks progress, finishes it, and reaches the goal', async ({ page }) => {
    await signUpFreshReader(page);

    // Discover → add.
    await page.goto('/en/discover?q=Hemingway');
    await expect(
      page.getByRole('heading', { level: 3, name: 'The Old Man and the Sea' }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Add to my library' }).click();
    // The card re-renders to its in-library state after the server action.
    await expect(page.getByRole('link', { name: 'Details' })).toBeVisible();
    await expect(page.getByText('Want to read', { exact: true })).toBeVisible();

    // Library → shelf and favourite.
    await page.goto('/en/library');
    await expect(page.getByText('1 book', { exact: true })).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 3, name: 'The Old Man and the Sea' }),
    ).toBeVisible();
    await expect(page.getByLabel('Shelf')).toHaveValue('wantToRead');

    const statusSaved = page.waitForResponse((response) => response.request().method() === 'POST');
    await page.getByLabel('Shelf').selectOption('reading');
    await statusSaved;
    await page.reload();
    await expect(page.getByLabel('Shelf')).toHaveValue('reading');

    const favoriteSaved = page.waitForResponse(
      (response) => response.request().method() === 'POST',
    );
    await page.getByRole('button', { name: 'Add to favourites' }).click();
    await expect(page.getByRole('button', { name: 'Remove from favourites' })).toBeVisible();
    await favoriteSaved;
    await page.reload();
    await expect(page.getByRole('button', { name: 'Remove from favourites' })).toBeVisible();

    // Reading tracker → direct progress then a session.
    await page.goto('/en/reading');
    await expect(page.getByRole('heading', { level: 2, name: 'Currently reading' })).toBeVisible();
    await expect(page.getByText('0 of 127 pages')).toBeVisible();

    await page.getByLabel('Current page').fill('10');
    await page.getByRole('button', { name: 'Update progress' }).click();
    await expect(page.getByText('Reading progress updated.').first()).toBeVisible();
    await expect(page.getByText('10 of 127 pages')).toBeVisible();

    await page.locator('summary').filter({ hasText: 'Log session' }).click();
    await page.getByLabel('Pages read').fill('20');
    await page.getByLabel('Minutes').fill('30');
    await page.getByLabel('Note').fill('A note from the Phase 04 journey.');
    await page
      .locator('form')
      .filter({ has: page.getByLabel('Pages read') })
      .getByRole('button', { name: 'Log session' })
      .click();
    await expect(page.getByText('Reading session saved.').first()).toBeVisible();
    await expect(page.getByText('30 of 127 pages')).toBeVisible();
    await expect(page.getByText('20 pages · 30 minutes')).toBeVisible();
    await expect(page.getByText('A note from the Phase 04 journey.')).toBeVisible();

    // Finishing the book counts towards the goal.
    await page.getByLabel('Current page').fill('127');
    await page.getByRole('button', { name: 'Update progress' }).click();
    await expect(page.getByText('Reading progress updated.').last()).toBeVisible();

    await page.goto('/en/goals');
    await expect(page.getByText('No goal set for this year')).toBeVisible();
    await page.getByLabel(/How many books do you want to finish/).fill('5');
    await page.getByRole('button', { name: 'Set goal' }).click();
    await expect(page.getByText('Reading goal saved.')).toBeVisible();
    await expect(page.getByText('1 of 5 books')).toBeVisible();
    await expect(page.getByText('Books completed this year')).toBeVisible();

    // Completed shelf → remove the book and return to an empty library.
    await page.goto('/en/library');
    await page.getByRole('link', { name: /Completed/ }).click();
    await expect(page).toHaveURL(/status=completed/);
    await expect(
      page.getByRole('heading', { level: 3, name: 'The Old Man and the Sea' }),
    ).toBeVisible();
    await expect(page.getByLabel('Shelf')).toHaveValue('completed');

    await page.getByRole('button', { name: 'Remove from library' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('Remove this book from your library?')).toBeVisible();
    await dialog.getByRole('button', { name: 'Remove from library' }).click();
    await expect(page.getByText('Book removed from your library.')).toBeVisible();
    await expect(page.getByText('No books on this shelf')).toBeVisible();

    await page.getByRole('link', { name: 'Show all books' }).click();
    await expect(page.getByText('Your library is empty')).toBeVisible();
    await expect(page.getByText('No books', { exact: true })).toBeVisible();
  });
});
