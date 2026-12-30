import { test, expect } from '../../fixtures/test';
import { addToCart } from '../../utils/order';

test(
  'ACC-01: botão de mostrar a senha tem nome acessível (BUG-10)',
  { tag: ['@extended', '@known-defect'] },
  async ({ page, loginPage }) => {
    await expect(loginPage.passwordInput).toBeVisible();

    await expect(page.getByRole('button', { name: /password/i })).toBeVisible();
  },
);

test(
  'ACC-01: botão de remover item do carrinho tem nome acessível (BUG-10)',
  { tag: ['@extended', '@known-defect'] },
  async ({ page, request, cartId, createProduct, checkoutPage }) => {
    const product = await createProduct({ stock: 10 });
    await addToCart(request, cartId, product.id, 1);
    await page.addInitScript((id) => sessionStorage.setItem('cart_id', id), cartId);
    await checkoutPage.goto();
    const item = page.getByRole('row', { name: product.name });
    await expect(item).toBeVisible();

    await expect(item.getByRole('button', { name: /remove|delete/i })).toBeVisible();
  },
);
