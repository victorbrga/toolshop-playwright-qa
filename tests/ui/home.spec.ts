import { test, expect } from '@playwright/test';

test('home abre e lista os produtos da loja', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/Toolshop/);
  await expect(page.getByRole('heading', { name: 'Combination Pliers' })).toBeVisible();
});
