import { expect, test } from '@playwright/test';

const routes = [
  '/ar',
  '/ar/discover',
  '/ar/discover/muqaddimah',
  '/ar/library',
  '/ar/reading',
  '/ar/goals',
  '/ar/reviews',
  '/ar/lists',
  '/ar/profile',
  '/ar/settings',
  '/ar/design',
  '/en',
  '/en/discover',
  '/en/discover/muqaddimah',
  '/en/library',
  '/en/reading',
  '/en/goals',
  '/en/reviews',
  '/en/lists',
  '/en/profile',
  '/en/settings',
  '/en/design',
];

for (const route of routes) {
  test(`loads ${route} without runtime errors`, async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(`console: ${message.text()}`);
    });
    page.on('pageerror', (error) => problems.push(`page: ${error.message}`));

    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();

    expect(problems).toEqual([]);
  });
}
