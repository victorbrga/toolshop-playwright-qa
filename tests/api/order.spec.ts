import { test, expect } from '../../fixtures/test';
import { createAuthHeaders } from '../../utils/customer';
import { addToCart, placeOrder } from '../../utils/order';

test(
  'CMP-21: um carrinho gera um único pedido (BUG-13)',
  { tag: '@known-defect' },
  async ({ request, cartId, createProduct, customerToken }) => {
    const product = await createProduct({ stock: 10 });
    expect((await addToCart(request, cartId, product.id, 1)).status()).toBe(200);

    expect((await placeOrder(request, customerToken, cartId)).status(), '1ª compra').toBe(201);
    const secondOrder = await placeOrder(request, customerToken, cartId);

    expect([404, 409, 422], '2ª compra do mesmo carrinho').toContain(secondOrder.status());
    const invoices = await request.get('/invoices', { headers: createAuthHeaders(customerToken) });
    expect((await invoices.json()).total).toBe(1);
  },
);
