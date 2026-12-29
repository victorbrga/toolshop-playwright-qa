import { test, expect } from '../../fixtures/test';
import { addToCart, getCartItems } from '../../utils/order';

test(
  'CMP-03: API recusa produto sem estoque (BUG-01)',
  { tag: '@known-defect' },
  async ({ request, cartId, createProduct }) => {
    const product = await createProduct({ stock: 0 });

    const response = await addToCart(request, cartId, product.id, 1);

    expect(response.status()).toBe(422);
    expect(await getCartItems(request, cartId)).toEqual([]);
  },
);

test(
  'CMP-25: a quantidade não pode passar do estoque (BUG-20)',
  { tag: '@known-defect' },
  async ({ request, cartId, createProduct }) => {
    const product = await createProduct({ stock: 3 });

    expect((await addToCart(request, cartId, product.id, 4)).status(), '4 unidades').toBe(422);
    expect((await addToCart(request, cartId, product.id, 3)).status(), '3 unidades').toBe(200);
    expect(await getCartItems(request, cartId)).toMatchObject([{ quantity: 3 }]);
  },
);
