import type { Route } from '@playwright/test';
import { test, expect } from '../../fixtures/test';
import { releaseResponse } from '../../utils/delayed-response';
import { env } from '../../utils/env';

for (const term of ['saw', 'a'.repeat(40)]) {
  test(
    `CMP-09: busca com ${term.length} caracteres é feita`,
    { tag: '@extended' },
    async ({ homePage, request }) => {
      const response = await request.get(`${env.apiUrl}/products/search`, { params: { q: term } });
      const { total } = await response.json();

      await homePage.goto();
      await homePage.waitForProductList();
      await homePage.search(term);

      await expect(homePage.resultCount(total, term)).toBeVisible();
    },
  );
}

for (const term of ['sa', 'a'.repeat(41)]) {
  test(
    `CMP-09: busca com ${term.length} caracteres exibe um aviso (BUG-07)`,
    { tag: ['@extended', '@known-defect'] },
    async ({ page, homePage }) => {
      await homePage.goto();
      await homePage.waitForProductList();
      await homePage.search(term);

      await expect(page.getByRole('alert')).toBeVisible();
    },
  );
}

test(
  'CMP-30: busca feita antes de a lista carregar mostra só o resultado (BUG-26)',
  { tag: ['@extended', '@known-defect'] },
  async ({ page, homePage, request }) => {
    const response = await request.get(`${env.apiUrl}/products/search`, { params: { q: 'saw' } });
    const { total } = await response.json();
    const result = homePage.resultCount(total, 'saw');
    const listRequested = new Promise<Route>((resolve) => {
      void page.route(`${env.apiUrl}/products`, resolve);
    });

    await homePage.goto();
    const delayedList = await listRequested;
    await homePage.search('saw');
    await expect(result).toBeVisible();
    await releaseResponse(page, delayedList);

    await expect(result).toBeVisible();
  },
);

test('HYB-01: produto criado pela API aparece na busca da loja', async ({
  homePage,
  page,
  createProduct,
}) => {
  const product = await createProduct({ stock: 10, price: 47.53 });
  // O nome inteiro passa do limite de 40 caracteres da busca; o final dele é único.
  const uniqueTerm = product.name.slice(-36);

  await homePage.goto();
  await homePage.waitForProductList();
  await homePage.search(uniqueTerm);

  await expect(homePage.resultCount(1, uniqueTerm)).toBeVisible();
  const card = page.getByRole('link', { name: product.name });
  await expect(card).toContainText('$47.53');
});
