import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

import { expect, test as setup } from '@playwright/test';

const authFile = resolve('tests/e2e/.auth/demo.json');

setup('sign in as the demo reader', async ({ page }) => {
  await page.goto('/ar/sign-in');

  await page.getByLabel('البريد الإلكتروني').fill('demo@booknest.app');
  await page.getByLabel('كلمة المرور').fill('BookNest!2026');
  await page.getByRole('button', { name: 'تسجيل الدخول', exact: true }).click();

  await expect(page).toHaveURL(/\/ar\/?$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('قارئ تجريبي');

  mkdirSync(dirname(authFile), { recursive: true });
  await page.context().storageState({ path: authFile });
});
