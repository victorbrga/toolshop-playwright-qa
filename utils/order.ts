import { expect, type APIRequestContext } from '@playwright/test';
import { createAuthHeaders } from './customer';
import { env } from './env';

export type Order = { id: string; invoice_number: string };

// Cidade e estado precisam ser os que a API associa a este CEP.
const BILLING_ADDRESS = {
  billing_street: 'Autarboulevard',
  billing_city: 'Stroe',
  billing_state: 'Groningen',
  billing_country: 'NL',
  billing_postal_code: '1011AB',
};

export async function createCart(request: APIRequestContext): Promise<string> {
  const response = await request.post(`${env.apiUrl}/carts`);
  expect(response.status(), 'criação do carrinho de teste').toBe(201);

  const { id } = await response.json();
  return id;
}

export async function deleteCart(request: APIRequestContext, cartId: string) {
  const response = await request.delete(`${env.apiUrl}/carts/${cartId}`);
  expect([204, 404], 'limpeza do carrinho de teste').toContain(response.status());
}

export function addToCart(
  request: APIRequestContext,
  cartId: string,
  productId: string,
  quantity: number,
) {
  return request.post(`${env.apiUrl}/carts/${cartId}`, {
    data: { product_id: productId, quantity },
  });
}

export async function getCartItems(
  request: APIRequestContext,
  cartId: string,
): Promise<{ product_id: string; quantity: number }[]> {
  const response = await request.get(`${env.apiUrl}/carts/${cartId}`);
  const { cart_items } = await response.json();
  return cart_items;
}

const CASH_ON_DELIVERY = { payment_method: 'cash-on-delivery', payment_details: {} };

export function placeOrder(
  request: APIRequestContext,
  customerToken: string,
  cartId: string,
  payment: { payment_method: string; payment_details: object } = CASH_ON_DELIVERY,
) {
  return request.post(`${env.apiUrl}/invoices`, {
    headers: createAuthHeaders(customerToken),
    data: {
      ...BILLING_ADDRESS,
      cart_id: cartId,
      ...payment,
    },
  });
}

export async function countInvoices(
  request: APIRequestContext,
  customerToken: string,
): Promise<number> {
  const response = await request.get(`${env.apiUrl}/invoices`, {
    headers: createAuthHeaders(customerToken),
  });
  expect(response.status(), 'consulta das faturas do cliente').toBe(200);

  const { total } = await response.json();
  return total;
}
