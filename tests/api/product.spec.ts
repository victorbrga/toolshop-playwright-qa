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
