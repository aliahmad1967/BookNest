import { expect, test } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('authentication', () => {
  test('protected routes redirect to the localized sign-in screen', async ({ page }) => {
    await page.goto('/ar/library');

    await expect(page).toHaveURL(/\/ar\/sign-in$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('تسجيل الدخول');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await page.goto('/en/profile');
    await expect(page).toHaveURL(/\/en\/sign-in$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  });

  test('rejects incorrect credentials without creating a session', async ({ page }) => {
    await page.goto('/ar/sign-in');

    await page.getByLabel('البريد الإلكتروني').fill('nobody@booknest.test');
    await page.getByLabel('كلمة المرور').fill('wrong-password-1');
    await page.getByRole('button', { name: 'تسجيل الدخول', exact: true }).click();

    await expect(page.locator('[data-slot="alert"]')).toContainText(
      'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    );
    await expect(page).toHaveURL(/\/ar\/sign-in$/);

    await page.goto('/ar/library');
    await expect(page).toHaveURL(/\/ar\/sign-in$/);
  });

  test('signs in with the demo account and labels it as demo data', async ({ page }) => {
    await page.goto('/ar/sign-in');

    await page.getByRole('button', { name: 'استخدام الحساب التجريبي' }).click();
    await expect(page.getByLabel('البريد الإلكتروني')).toHaveValue('demo@booknest.app');
    await expect(page.getByLabel('كلمة المرور')).toHaveValue('BookNest!2026');

    await page.getByRole('button', { name: 'تسجيل الدخول', exact: true }).click();

    await expect(page).toHaveURL(/\/ar\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('قارئ تجريبي');

    await page.getByRole('button', { name: 'قائمة الحساب' }).click();
    const menu = page.getByRole('menu');
    await expect(menu).toContainText('قارئ تجريبي');
    await expect(menu).toContainText('demo@booknest.app');
    await expect(menu).toContainText('حساب تجريبي');
  });

  test('signs out and protects the app again', async ({ page }) => {
    await page.goto('/ar/sign-in');
    await page.getByRole('button', { name: 'استخدام الحساب التجريبي' }).click();
    await page.getByRole('button', { name: 'تسجيل الدخول', exact: true }).click();
    await expect(page).toHaveURL(/\/ar\/?$/);

    await page.getByRole('button', { name: 'قائمة الحساب' }).click();
    await page.getByRole('menuitem', { name: 'تسجيل الخروج' }).click();

    await expect(page).toHaveURL(/\/ar\/sign-in$/);

    await page.goto('/ar/profile');
    await expect(page).toHaveURL(/\/ar\/sign-in$/);
  });

  test('sends a signed-in reader away from the auth screens', async ({ page }) => {
    await page.goto('/ar/sign-in');
    await page.getByRole('button', { name: 'استخدام الحساب التجريبي' }).click();
    await page.getByRole('button', { name: 'تسجيل الدخول', exact: true }).click();
    await expect(page).toHaveURL(/\/ar\/?$/);

    await page.goto('/ar/sign-up');
    await expect(page).toHaveURL(/\/ar\/?$/);
  });

  test('creates a new local account', async ({ page }) => {
    const email = `reader-${Date.now()}@booknest.test`;

    await page.goto('/ar/sign-up');
    await page.getByLabel('الاسم').fill('قارئ جديد');
    await page.getByLabel('البريد الإلكتروني').fill(email);
    await page.getByLabel('كلمة المرور', { exact: true }).fill('BookNest123');
    await page.getByLabel('تأكيد كلمة المرور').fill('BookNest123');
    await page.getByRole('button', { name: 'إنشاء الحساب' }).click();

    await expect(page).toHaveURL(/\/ar\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('قارئ جديد');

    await page.goto('/ar/profile');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('الملف الشخصي');
    await expect(page.getByRole('definition').filter({ hasText: email })).toBeVisible();
  });

  test('validates the sign-up form on the server', async ({ page }) => {
    await page.goto('/ar/sign-up');

    await page.getByLabel('الاسم').fill('ق');
    await page.getByLabel('البريد الإلكتروني').fill('not-an-email');
    await page.getByLabel('كلمة المرور', { exact: true }).fill('abcdefgh');
    await page.getByLabel('تأكيد كلمة المرور').fill('different1');
    await page.getByRole('button', { name: 'إنشاء الحساب' }).click();

    await expect(page.getByText('الاسم يجب أن يكون بين حرفين و٨٠ حرفاً.')).toBeVisible();
    await expect(page.getByText('أدخل بريداً إلكترونياً صالحاً.')).toBeVisible();
    await expect(page.getByText('أضف حرفاً واحداً ورقماً على الأقل.')).toBeVisible();
    await expect(page.getByText('كلمتا المرور غير متطابقتين.')).toBeVisible();
    await expect(page).toHaveURL(/\/ar\/sign-up$/);
  });
});
