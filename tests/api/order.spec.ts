import { randomUUID } from 'node:crypto';
import { test, expect } from '../../fixtures/test';
import { createAuthHeaders, createCustomer, getToken } from '../../utils/customer';
import { addToCart, countInvoices, placeOrder } from '../../utils/order';

const VALID_CARD = {
  credit_card_number: '1111-1111-1111-1111',
  expiration_date: '12/2099',
  cvv: '123',
  card_holder_name: 'Ana Souza',
};

for (const { description, field, value } of [
  { description: 'número incompleto', field: 'credit_card_number', value: '1111-1111' },
  { description: 'validade vencida', field: 'expiration_date', value: '01/2020' },
  { description: 'CVV com 2 dígitos', field: 'cvv', value: '12' },
  { description: 'nome com números', field: 'card_holder_name', value: 'Ana 123' },
]) {
  test(`CMP-05: cartão com ${description} é recusado`, async ({ request }) => {
    const response = await request.post('/payment/check', {
      data: {
        payment_method: 'credit-card',
        payment_details: { ...VALID_CARD, [field]: value },
      },
    });

    expect(response.status()).toBe(422);
    const { errors } = await response.json();
    expect(Object.keys(errors)).toEqual([`payment_details.${field}`]);
  });
}

test('CMP-15: cliente não acessa a fatura de outro cliente', async ({
  request,
  cartId,
  createProduct,
  customerToken,
}) => {
  const product = await createProduct({ stock: 10 });
  expect((await addToCart(request, cartId, product.id, 1)).status()).toBe(200);
  const order = await placeOrder(request, customerToken, cartId);
  expect(order.status()).toBe(201);
  const invoice = await order.json();
  const otherToken = await getToken(request, await createCustomer(request));

  const asOwner = await request.get(`/invoices/${invoice.id}`, {
    headers: createAuthHeaders(customerToken),
  });
  const asOther = await request.get(`/invoices/${invoice.id}`, {
    headers: createAuthHeaders(otherToken),
  });

  expect(asOwner.status(), 'dono da fatura').toBe(200);
  expect(asOther.status(), 'outro cliente').toBe(404);
  expect(await asOther.text()).not.toContain(invoice.invoice_number);
});

const PRODUCT = { stock: 10, price: 10.33 };
const RENTAL = { stock: 10, price: 20.1, isRental: true };

for (const { cart, items, subtotal, total } of [
  { cart: 'só produto', items: [PRODUCT], subtotal: 10.33, total: 10.33 },
  { cart: 'só aluguel', items: [RENTAL], subtotal: 20.1, total: 20.1 },
  { cart: 'produto e aluguel (15%)', items: [PRODUCT, RENTAL], subtotal: 30.43, total: 25.87 },
]) {
  test(`CMP-19: total da fatura com ${cart}`, async ({
    request,
    cartId,
    createProduct,
    customerToken,
  }) => {
    for (const item of items) {
      const product = await createProduct(item);
      expect((await addToCart(request, cartId, product.id, 1)).status()).toBe(200);
    }

    const order = await placeOrder(request, customerToken, cartId);
    expect(order.status()).toBe(201);
    const { id } = await order.json();

    const invoice = await request.get(`/invoices/${id}`, {
      headers: createAuthHeaders(customerToken),
    });
    expect(await invoice.json()).toMatchObject({ subtotal, total });
  });
}

test(
  'CMP-20: API recusa pedido com carrinho vazio (BUG-12)',
  { tag: '@known-defect' },
  async ({ request, cartId, customerToken }) => {
    const order = await placeOrder(request, customerToken, cartId);

    expect.soft(order.status()).toBe(422);
    expect(await countInvoices(request, customerToken)).toBe(0);
  },
);

test(
  'CMP-21: um carrinho gera um único pedido (BUG-13)',
  { tag: '@known-defect' },
  async ({ request, cartId, createProduct, customerToken }) => {
    const product = await createProduct({ stock: 10 });
    expect((await addToCart(request, cartId, product.id, 1)).status()).toBe(200);

    expect((await placeOrder(request, customerToken, cartId)).status(), '1ª compra').toBe(201);
    const secondOrder = await placeOrder(request, customerToken, cartId);

    expect([404, 409, 422], '2ª compra do mesmo carrinho').toContain(secondOrder.status());
    expect(await countInvoices(request, customerToken)).toBe(1);
  },
);

test(
  'CMP-22: carrinho inexistente não deixa fatura gravada (BUG-14)',
  { tag: '@known-defect' },
  async ({ request, customerToken }) => {
    const order = await placeOrder(request, customerToken, randomUUID());

    expect(order.status()).toBe(404);
    expect(await countInvoices(request, customerToken)).toBe(0);
  },
);

test(
  'CMP-26: API recusa pedido com cartão inválido (BUG-21)',
  { tag: '@known-defect' },
  async ({ request, cartId, createProduct, customerToken }) => {
    const product = await createProduct({ stock: 10 });
    expect((await addToCart(request, cartId, product.id, 1)).status()).toBe(200);

    const order = await placeOrder(request, customerToken, cartId, {
      payment_method: 'credit-card',
      payment_details: {
        credit_card_number: '1234',
        expiration_date: '01/2020',
        cvv: '1',
        card_holder_name: 'Ana 123',
      },
    });

    expect.soft(order.status()).toBe(422);
    expect(await countInvoices(request, customerToken)).toBe(0);
  },
);

test(
  'CMP-27: a fatura não devolve os dados completos do cartão (BUG-22)',
  { tag: '@known-defect' },
  async ({ request, cartId, createProduct, customerToken }) => {
    const product = await createProduct({ stock: 10 });
    await addToCart(request, cartId, product.id, 1);
    const order = await placeOrder(request, customerToken, cartId, {
      payment_method: 'credit-card',
      payment_details: VALID_CARD,
    });
    expect(order.status()).toBe(201);
    const { id } = await order.json();

    const headers = createAuthHeaders(customerToken);
    const invoice = await request.get(`/invoices/${id}`, { headers });

    expect(invoice.status()).toBe(200);
    const body = await invoice.text();
    expect.soft(body, 'número do cartão').not.toContain(VALID_CARD.credit_card_number);
    // Com as aspas: "123" solto poderia fazer parte de um ID.
    expect(body, 'CVV').not.toContain(`"${VALID_CARD.cvv}"`);
  },
);
