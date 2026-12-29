import type { APIRequestContext } from '@playwright/test';
import { test, expect } from '../../fixtures/test';
import { createCustomer, getToken } from '../../utils/customer';

function createAuthHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

function sendMessage(
  request: APIRequestContext,
  headers: Record<string, string>,
  messageLength: number,
) {
  return request.post('/messages', {
    headers,
    data: { subject: 'webmaster', message: 'a'.repeat(messageLength) },
  });
}

test('CTT-09: mensagem aceita até 250 caracteres', async ({ request, customerToken }) => {
  const headers = createAuthHeaders(customerToken);

  expect((await sendMessage(request, headers, 250)).status(), '250 caracteres').toBe(200);
  expect((await sendMessage(request, headers, 251)).status(), '251 caracteres').toBe(422);

  const { data } = await (await request.get('/messages', { headers })).json();
  expect(data, 'só a mensagem válida foi gravada').toHaveLength(1);
});

test(
  'CTT-13: a API aplica o mínimo de 50 caracteres (BUG-16)',
  { tag: '@known-defect' },
  async ({ request, customerToken }) => {
    const headers = createAuthHeaders(customerToken);

    expect((await sendMessage(request, headers, 50)).status(), '50 caracteres').toBe(200);
    expect((await sendMessage(request, headers, 49)).status(), '49 caracteres').toBe(422);
  },
);

test(
  'CTT-14: cliente não responde à mensagem de outro cliente (BUG-19)',
  { tag: '@known-defect' },
  async ({ request, customerToken }) => {
    const otherCustomer = await createCustomer(request);
    const ownerHeaders = createAuthHeaders(customerToken);
    const otherHeaders = createAuthHeaders(await getToken(request, otherCustomer));
    const { id } = await (await sendMessage(request, ownerHeaders, 50)).json();

    const reply = await request.post(`/messages/${id}/reply`, {
      headers: otherHeaders,
      data: { message: 'Resposta de quem não é dono da mensagem' },
    });

    expect([403, 404]).toContain(reply.status());
    const message = await (await request.get(`/messages/${id}`, { headers: ownerHeaders })).json();
    expect(message.replies).toHaveLength(0);
  },
);
