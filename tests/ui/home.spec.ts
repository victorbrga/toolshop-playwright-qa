import { test, expect } from '../../fixtures/test';

test('home abre e lista os produtos da loja', async ({ page, homePage }) => {
  await homePage.goto();

  await expect(page).toHaveTitle(/Toolshop/);
  await expect(homePage.productNames).toHaveCount(9);
});
