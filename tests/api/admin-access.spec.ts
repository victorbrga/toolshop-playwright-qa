import { test, expect } from '../../fixtures/test';
import { createAuthHeaders, createCustomer, getToken } from '../../utils/customer';
import { addToCart, countInvoices, placeOrder } from '../../utils/order';

test('ADM-01: lista de usuários exige login', async ({ request }) => {
  expect((await request.get('/users')).status()).toBe(401);
});

test('ADM-02: cliente não acessa a lista de usuários', async ({ request, customerToken }) => {
  const response = await request.get('/users', { headers: createAuthHeaders(customerToken) });

  expect(response.status()).toBe(403);
});

test('ADM-03: administrador acessa a lista de usuários, sem as senhas', async ({
  request,
  adminToken,
}) => {
  const response = await request.get('/users', { headers: createAuthHeaders(adminToken) });

  expect(response.status()).toBe(200);
  const { data } = await response.json();
  expect(data[0]).toHaveProperty('email');
  expect(data[0]).not.toHaveProperty('password');
});

test('ADM-04: cliente vê apenas as próprias faturas', async ({
  request,
  cartId,
  createProduct,
  customerToken,
}) => {
  const product = await createProduct({ stock: 10 });
  await addToCart(request, cartId, product.id, 1);
  const order = await placeOrder(request, customerToken, cartId);
  expect(order.status()).toBe(201);
  const otherToken = await getToken(request, await createCustomer(request));

  expect(await countInvoices(request, customerToken), 'cliente que comprou').toBe(1);
  expect(await countInvoices(request, otherToken), 'cliente sem compras').toBe(0);
});

test(
  'ADM-05: status de pedido desconhecido é recusado',
  { tag: '@extended' },
  async ({ request, cartId, createProduct, customerToken, adminToken }) => {
    const headers = createAuthHeaders(adminToken);
    const product = await createProduct({ stock: 10 });
    await addToCart(request, cartId, product.id, 1);
    const { id } = await (await placeOrder(request, customerToken, cartId)).json();

    const update = await request.put(`/invoices/${id}/status`, {
      headers,
      data: { status: 'INEXISTENTE' },
    });

    expect(update.status()).toBe(422);
    const invoice = await (await request.get(`/invoices/${id}`, { headers })).json();
    expect(invoice.status).toBe('AWAITING_FULFILLMENT');
  },
);

for (const { user, isLoggedIn, status } of [
  { user: 'visitante', isLoggedIn: false, status: 401 },
  { user: 'cliente', isLoggedIn: true, status: 403 },
]) {
  test(
    `ADM-06: ${user} não altera o preço de um produto (BUG-18)`,
    { tag: '@known-defect' },
    async ({ request, createProduct, customerToken }) => {
      const product = await createProduct({ stock: 10, price: 50 });

      const update = await request.patch(`/products/${product.id}`, {
        headers: isLoggedIn ? createAuthHeaders(customerToken) : {},
        data: { price: 0.01 },
      });

      expect.soft(update.status()).toBe(status);
      const { price } = await (await request.get(`/products/${product.id}`)).json();
      expect(price).toBe(50);
    },
  );
}

test(
  'ADM-07: cliente não altera o status do pedido de outro cliente (BUG-27)',
  { tag: '@known-defect' },
  async ({ request, cartId, createProduct, customerToken }) => {
    const product = await createProduct({ stock: 10 });
    await addToCart(request, cartId, product.id, 1);
    const { id } = await (await placeOrder(request, customerToken, cartId)).json();
    const otherToken = await getToken(request, await createCustomer(request));

    const update = await request.put(`/invoices/${id}/status`, {
      headers: createAuthHeaders(otherToken),
      data: { status: 'COMPLETED' },
    });

    expect.soft([403, 404]).toContain(update.status());
    const headers = createAuthHeaders(customerToken);
    const invoice = await (await request.get(`/invoices/${id}`, { headers })).json();
    expect(invoice.status).toBe('AWAITING_FULFILLMENT');
  },
);
