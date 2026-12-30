import { randomUUID } from 'node:crypto';
import type { APIRequestContext, Page, Route } from '@playwright/test';
import { test, expect } from '../../fixtures/test';
import { createAuthHeaders, getToken } from '../../utils/customer';
import { releaseResponse } from '../../utils/delayed-response';
import { env } from '../../utils/env';
import { addToCart, countInvoices, getCartItems } from '../../utils/order';

function trackSentOrders(page: Page) {
  const sentOrders: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'POST' && request.url().endsWith('/invoices')) {
      sentOrders.push(request.url());
    }
  });
  return sentOrders;
}

async function getOnlyInvoice(request: APIRequestContext, customerToken: string) {
  const headers = createAuthHeaders(customerToken);
  const invoices = await (await request.get(`${env.apiUrl}/invoices`, { headers })).json();
  expect(invoices.total, 'faturas do cliente').toBe(1);

  const [{ id }] = invoices.data;
  return (await request.get(`${env.apiUrl}/invoices/${id}`, { headers })).json();
}

test('CMP-01: cliente logado conclui uma compra', async ({
  customerProductPage,
  checkoutPage,
  createProduct,
  customerToken,
  request,
}) => {
  // Jornada longa: perto do limite de 30 s com o Toolshop no Docker.
  test.slow();
  const product = await createProduct({ stock: 10, price: 10.33 });

  await test.step('Dado um cliente logado com 2 unidades no carrinho', async () => {
    await customerProductPage.goto(product.id);
    await customerProductPage.quantityInput.fill('2');
    await customerProductPage.addToCartButton.click();
    await expect(customerProductPage.cartLink).toHaveText('2');
    await customerProductPage.cartLink.click();
  });

  await test.step('Quando conclui o checkout', async () => {
    await checkoutPage.goToPayment();
    await checkoutPage.payOnDelivery();
    await expect(checkoutPage.orderConfirmation).toBeVisible();
  });

  await test.step('Então a fatura da tela existe na API com item e total corretos', async () => {
    const invoice = await getOnlyInvoice(request, customerToken);
    await expect(checkoutPage.orderConfirmation).toContainText(invoice.invoice_number);
    expect(invoice).toMatchObject({
      total: 20.66,
      invoicelines: [{ product_id: product.id, quantity: 2 }],
    });
  });

  await test.step('E o carrinho fica vazio', async () => {
    await expect(customerProductPage.cartLink).toBeHidden();
  });
});

test.describe('Compra em viewport mobile', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test(
    'CMP-18: cliente logado conclui uma compra no celular',
    { tag: '@extended' },
    async ({ page, customerProductPage, checkoutPage, createProduct, customerToken, request }) => {
      test.slow();
      const product = await createProduct({ stock: 10, price: 10.33 });
      const menuButton = page.getByRole('button', { name: 'Toggle navigation' });

      await customerProductPage.goto(product.id);
      await customerProductPage.addToCartButton.tap();
      await expect(customerProductPage.addedToCartMessage).toBeVisible();
      await menuButton.tap();
      await customerProductPage.cartLink.tap();
      await checkoutPage.goToPayment();
      await checkoutPage.payOnDelivery();
      await expect(checkoutPage.orderConfirmation).toBeVisible();

      const invoice = await getOnlyInvoice(request, customerToken);
      await expect(checkoutPage.orderConfirmation).toContainText(invoice.invoice_number);
      expect(invoice).toMatchObject({
        total: 10.33,
        invoicelines: [{ product_id: product.id, quantity: 1 }],
      });

      // Menu aberto: sem isso, o carrinho estaria escondido junto com o menu.
      await expect(page.getByRole('link', { name: 'Contact' })).toBeVisible();
      await expect(customerProductPage.cartLink).toBeHidden();
    },
  );
});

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
    // Sem folga, a lentidão do Toolshop esconderia o motivo real da falha.
    test.slow();
    const createdCarts: string[] = [];
    page.on('request', (sent) => {
      if (sent.method() === 'POST' && sent.url().endsWith('/carts')) createdCarts.push(sent.url());
    });
    const search = await request.get(`${env.apiUrl}/products/search`, {
      params: { q: 'Combination Pliers' },
    });
    const [product] = (await search.json()).data;
    await productPage.goto(product.id);

    await productPage.addToCartButton.dblclick();

    expect.soft(createdCarts).toHaveLength(1);
    await expect(productPage.addedToCartMessage.first()).toBeVisible();
    const cartId = await page.evaluate(() => sessionStorage.getItem('cart_id') ?? '');
    await expect(async () => {
      const [item] = await getCartItems(request, cartId);
      await expect(productPage.cartLink).toHaveText(String(item?.quantity), { timeout: 1_000 });
    }, 'contador da tela igual à quantidade na API').toPass({ timeout: 10_000 });
  },
);

test(
  'CMP-28: checkout aberto sem carrinho avisa que está vazio (BUG-23)',
  { tag: ['@extended', '@known-defect'] },
  async ({ page, checkoutPage }) => {
    await checkoutPage.goto();
    await expect(page.getByRole('link', { name: 'Home' })).toBeVisible();

    await expect(page.getByText('The cart is empty.')).toBeVisible();
  },
);

test(
  'CMP-29: endereço digitado no checkout não é sobrescrito (BUG-24)',
  { tag: ['@extended', '@known-defect'] },
  async ({ page, customerProductPage, createProduct, checkoutPage }) => {
    test.slow();
    const product = await createProduct({ stock: 10 });
    await customerProductPage.goto(product.id);
    await customerProductPage.addToCartButton.click();
    await expect(customerProductPage.addedToCartMessage).toBeVisible();
    const delayedProfiles: Route[] = [];
    await page.route('**/users/me', (route) => void delayedProfiles.push(route));

    await customerProductPage.cartLink.click();
    await checkoutPage.proceedButton.click();
    await checkoutPage.proceedButton.click();
    await checkoutPage.streetInput.fill('Rua digitada pelo cliente');
    for (const route of delayedProfiles) await releaseResponse(page, route);

    await expect(checkoutPage.streetInput).toHaveValue('Rua digitada pelo cliente');
  },
);

test('CMP-11: falha no pagamento não gera pedido', async ({
  page,
  customerPaymentPage,
  customerToken,
  cartId,
  request,
}) => {
  const sentOrders = trackSentOrders(page);
  // A API de teste nunca recusa um pagamento válido, então a recusa é simulada.
  await page.route('**/payment/check', (route) =>
    route.fulfill({
      status: 402,
      headers: { 'access-control-allow-origin': '*' },
      json: { error: 'Payment declined' },
    }),
  );

  await customerPaymentPage.checkPayment();

  await expect(page.getByText('Payment declined')).toBeVisible();

  const secondCheck = page.waitForResponse('**/payment/check');
  await customerPaymentPage.confirmButton.click();
  await secondCheck;

  expect(sentOrders).toHaveLength(0);
  expect(await countInvoices(request, customerToken)).toBe(0);
  expect(await getCartItems(request, cartId)).toMatchObject([{ quantity: 1 }]);
});

test(
  'CMP-12: sessão expirada no checkout pede novo login e preserva o carrinho (BUG-25)',
  { tag: ['@extended', '@known-defect'] },
  async ({ page, customerPaymentPage, customer, customerToken, cartId, request }) => {
    await customerPaymentPage.checkPayment();
    await expect(customerPaymentPage.paymentApproved).toBeVisible();
    const logout = await request.get(`${env.apiUrl}/users/logout`, {
      headers: createAuthHeaders(customerToken),
    });
    expect(logout.status(), 'fim da sessão').toBe(200);

    await customerPaymentPage.confirmButton.click();

    await expect.soft(page.getByLabel('Email address')).toBeVisible();
    expect(await countInvoices(request, await getToken(request, customer))).toBe(0);
    expect(await getCartItems(request, cartId)).toMatchObject([{ quantity: 1 }]);
  },
);

test(
  'CMP-13: clique duplo em "Confirm" gera uma só fatura (BUG-13)',
  { tag: ['@extended', '@known-defect'] },
  async ({ page, customerPaymentPage, customerToken, request }) => {
    const sentOrders = trackSentOrders(page);
    await customerPaymentPage.checkPayment();
    await expect(customerPaymentPage.paymentApproved).toBeVisible();

    await customerPaymentPage.confirmButton.dblclick();

    expect.soft(sentOrders).toHaveLength(1);
    await expect(customerPaymentPage.orderConfirmation).toBeVisible();
    expect(await countInvoices(request, customerToken)).toBe(1);
  },
);

test(
  'CMP-16: subtotal, desconto e total da tela batem com os preços da API',
  { tag: '@extended' },
  async ({ page, checkoutPage, cartId, createProduct, request }) => {
    const product = await createProduct({ stock: 10, price: 10.33 });
    const rental = await createProduct({ stock: 10, price: 20.1, isRental: true });
    await addToCart(request, cartId, product.id, 3);
    await addToCart(request, cartId, rental.id, 2);
    await page.addInitScript((id) => sessionStorage.setItem('cart_id', id), cartId);

    await checkoutPage.goto();

    await expect(page.getByRole('row', { name: product.name })).toContainText('$30.99');
    await expect(page.getByRole('row', { name: rental.name })).toContainText('$40.20');
    await expect(page.getByRole('row', { name: /^Subtotal/ })).toContainText('$71.19');
    await expect(page.getByRole('row', { name: /^Discount \(15%\)/ })).toContainText('$10.68');
    await expect(page.getByRole('row', { name: /^Total/ })).toContainText('$60.51');
  },
);

test(
  'CMP-17: produto inexistente mostra "não encontrado" (BUG-05)',
  { tag: ['@extended', '@known-defect'] },
  async ({ page, productPage }) => {
    await productPage.goto(randomUUID());

    await expect(page.getByText(/not found/i)).toBeVisible();
  },
);
