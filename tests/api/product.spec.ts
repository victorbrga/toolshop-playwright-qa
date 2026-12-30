import { randomUUID } from 'node:crypto';
import { test, expect } from '../../fixtures/test';

test(
  'CMP-24: relacionados de um produto inexistente respondem 404 (BUG-04)',
  { tag: ['@extended', '@known-defect'] },
  async ({ request }) => {
    const response = await request.get(`/products/${randomUUID()}/related`);

    expect.soft(response.status()).toBe(404);
    const body = await response.json();
    for (const internalDetail of ['exception', 'file', 'trace']) {
      expect.soft(body).not.toHaveProperty(internalDetail);
    }
  },
);

test(
  'CMP-31: busca com uma palavra curta do nome encontra o produto (BUG-28)',
  { tag: ['@extended', '@known-defect'] },
  async ({ request, createProduct }) => {
    const product = await createProduct({ stock: 10 });
    const uniqueCode = product.name.slice(-12);
    const search = async (q: string) =>
      (await request.get('/products/search', { params: { q } })).json();

    expect(await search(uniqueCode), 'sem a palavra curta').toMatchObject({ total: 1 });

    expect(await search(`de ${uniqueCode}`), 'com a palavra curta').toMatchObject({ total: 1 });
  },
);
