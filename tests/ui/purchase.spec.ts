import { test, expect } from '../../fixtures/test';
import { getCartItems } from '../../utils/order';

test('CMP-02: tela impede adicionar produto sem estoque', async ({
  productPage,
  createProduct,
}) => {
  const product = await createProduct({ stock: 0 });

  await productPage.goto(product.id);

  await expect(productPage.outOfStockMessage).toBeVisible();
  await expect(productPage.addToCartButton).toBeDisabled();
});

test(
  'CMP-04: tela não avança com carrinho vazio',
  { tag: '@extended' },
  async ({ page, productPage, createProduct }) => {
    const product = await createProduct({ stock: 10 });
    const proceedButton = page.getByRole('button', { name: 'Proceed to checkout' });

    await test.step('com um item, a tela permite avançar', async () => {
      await productPage.goto(product.id);
      await productPage.addToCartButton.click();
      await expect(productPage.addedToCartMessage).toBeVisible();
      await productPage.cartLink.click();
      await expect(proceedButton).toBeVisible();
    });

    await test.step('sem o item, a tela não permite avançar', async () => {
      // Só CSS encontra este botão: ele não tem papel nem nome acessível (BUG-10).
      await page.getByRole('row', { name: product.name }).locator('.btn-danger').click();
      await expect(page.getByText('The cart is empty.')).toBeVisible();
      await expect(proceedButton).toBeHidden();
    });
  },
);

test(
  'CMP-10: clique duplo em "Add to cart" cria um só carrinho (BUG-03)',
  { tag: '@known-defect' },
  async ({ page, productPage, request }) => {
    const createdCarts: string[] = [];
    page.on('request', (sent) => {
      if (sent.method() === 'POST' && sent.url().endsWith('/carts')) createdCarts.push(sent.url());
    });
    await page.goto('/');
    await page.getByRole('heading', { name: 'Combination Pliers' }).click();

    await productPage.addToCartButton.dblclick();
    await expect(productPage.addedToCartMessage.first()).toBeVisible();

    expect.soft(createdCarts).toHaveLength(1);
    const cartId = await page.evaluate(() => sessionStorage.getItem('cart_id') ?? '');
    await expect(async () => {
      const [item] = await getCartItems(request, cartId);
      await expect(productPage.cartLink).toHaveText(String(item?.quantity), { timeout: 1_000 });
    }, 'contador da tela igual à quantidade na API').toPass({ timeout: 10_000 });
  },
);
