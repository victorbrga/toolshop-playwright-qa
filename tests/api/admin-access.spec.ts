import { test, expect } from '../../fixtures/test';
import { createAuthHeaders, createCustomer, getToken } from '../../utils/customer';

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

test('ADM-04: cliente vê apenas as próprias faturas', async ({ request, customerToken, order }) => {
  const headers = createAuthHeaders(customerToken);
  const otherHeaders = createAuthHeaders(await getToken(request, await createCustomer(request)));
  const { id: userId } = await (await request.get('/users/me', { headers })).json();

  const ownInvoices = await (await request.get('/invoices', { headers })).json();
  const otherInvoices = await (await request.get('/invoices', { headers: otherHeaders })).json();

  expect(ownInvoices.data, 'cliente que comprou').toEqual([
    expect.objectContaining({ id: order.id, user_id: userId }),
  ]);
  expect(otherInvoices.data, 'cliente sem compras').toEqual([]);
});

test(
  'ADM-05: status de pedido desconhecido é recusado',
  { tag: '@extended' },
  async ({ request, order, adminToken }) => {
    const headers = createAuthHeaders(adminToken);

    const update = await request.put(`/invoices/${order.id}/status`, {
      headers,
      data: { status: 'INEXISTENTE' },
    });

    expect(update.status()).toBe(422);
    const invoice = await (await request.get(`/invoices/${order.id}`, { headers })).json();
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
  async ({ request, customerToken, order }) => {
    const otherToken = await getToken(request, await createCustomer(request));

    const update = await request.put(`/invoices/${order.id}/status`, {
      headers: createAuthHeaders(otherToken),
      data: { status: 'COMPLETED' },
    });

    expect.soft([403, 404]).toContain(update.status());
    const headers = createAuthHeaders(customerToken);
    const invoice = await (await request.get(`/invoices/${order.id}`, { headers })).json();
    expect(invoice.status).toBe('AWAITING_FULFILLMENT');
  },
);
