import { randomUUID } from 'node:crypto';
import { expect, type APIRequestContext } from '@playwright/test';
import { createAuthHeaders } from './customer';
import { env } from './env';

export type NewProduct = { stock: number; price?: number; isRental?: boolean };
export type Product = { id: string; name: string; price: number };

async function getFirstId(request: APIRequestContext, path: string): Promise<string> {
  const response = await request.get(`${env.apiUrl}${path}`);
  const [first] = await response.json();
  return first.id;
}

export async function createProduct(
  request: APIRequestContext,
  adminToken: string,
  { stock, price = 10, isRental = false }: NewProduct,
): Promise<Product> {
  const [brandId, categoryId, imageId] = await Promise.all([
    getFirstId(request, '/brands'),
    getFirstId(request, '/categories'),
    getFirstId(request, '/images'),
  ]);

  const response = await request.post(`${env.apiUrl}/products`, {
    headers: createAuthHeaders(adminToken),
    data: {
      name: `Produto de teste ${randomUUID()}`,
      stock,
      price,
      is_rental: isRental,
      is_location_offer: false,
      brand_id: brandId,
      category_id: categoryId,
      product_image_id: imageId,
    },
  });
  expect(response.status(), 'criação do produto de teste').toBe(201);

  return response.json();
}

export async function deleteProduct(request: APIRequestContext, adminToken: string, id: string) {
  const response = await request.delete(`${env.apiUrl}/products/${id}`, {
    headers: createAuthHeaders(adminToken),
  });
  // 409: o produto já foi vendido, e a API o mantém por causa da fatura.
  expect([204, 409], 'limpeza do produto de teste').toContain(response.status());
}
