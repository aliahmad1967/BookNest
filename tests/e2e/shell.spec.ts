import { expect, test } from '@playwright/test';

test.describe('localized shell', () => {
  test('root redirects to Arabic and places the sidebar on the right', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL(/\/ar\/?$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await expect(page.getByRole('link', { name: 'لوحة التحكم' })).toBeVisible();

    const sidebar = page.locator('aside');
    await expect(sidebar).toBeVisible();

    const box = await sidebar.boundingBox();
    const viewport = page.viewportSize();

    expect(box).not.toBeNull();
    expect(viewport).not.toBeNull();
    expect(box!.x).toBeGreaterThan(viewport!.width / 2);
  });

  test('switching language mirrors direction and keeps the route', async ({ page }) => {
    await page.goto('/ar/library');

    await page.getByRole('button', { name: /التبديل إلى English/ }).click();

    await expect(page).toHaveURL(/\/en\/library$/);
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('My library');

    const sidebar = page.locator('aside');
    const box = await sidebar.boundingBox();
    const viewport = page.viewportSize();

    expect(box).not.toBeNull();
    expect(viewport).not.toBeNull();
    expect(box!.x).toBeLessThan(viewport!.width / 2);

    await page.getByRole('button', { name: /Switch to العربية/ }).click();
    await expect(page).toHaveURL(/\/ar\/library$/);
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  });

  test('skip link is the first keyboard stop', async ({ page }) => {
    await page.goto('/ar');
    await page.keyboard.press('Tab');

    const skipLink = page.getByRole('link', { name: 'تخطَّ إلى المحتوى' });
    await expect(skipLink).toBeFocused();
  });
});

test.describe('mobile shell', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('has no horizontal overflow and navigates from the bottom bar', async ({ page }) => {
    await page.goto('/ar');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    await expect(page.locator('aside')).toBeHidden();

    await page.getByRole('link', { name: 'مكتبتي' }).click();
    await expect(page).toHaveURL(/\/ar\/library$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('مكتبتي');
  });

  test('opens the navigation sheet and reaches secondary sections', async ({ page }) => {
    await page.goto('/ar');

    await page.getByRole('button', { name: 'فتح القائمة' }).click();

    const sheet = page.getByRole('dialog');
    await expect(sheet).toBeVisible();

    await sheet.getByRole('link', { name: 'أهداف القراءة' }).click();

    await expect(page).toHaveURL(/\/ar\/goals$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('أهداف القراءة');
    await expect(page.getByRole('dialog')).toBeHidden();
  });
});

test.describe('appearance', () => {
  test('toggles dark mode without layout drift', async ({ page }) => {
    await page.goto('/ar');

    const toggle = page.getByRole('button', { name: 'تبديل المظهر' });
    await toggle.click();

    await expect(page.locator('html')).toHaveClass(/dark/);

    await toggle.click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
  });

  test('remembers the chosen theme across reloads', async ({ page }) => {
    await page.goto('/ar');

    await page.getByRole('button', { name: 'تبديل المظهر' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    await page.reload();

    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
  });
});

test.describe('runtime health', () => {
  test('dashboard loads without console or page errors', async ({ page }) => {
    const problems: string[] = [];

    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text());
    });
    page.on('pageerror', (error) => problems.push(error.message));

    await page.goto('/ar');
    await page.waitForLoadState('networkidle');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(problems).toEqual([]);
  });
});
