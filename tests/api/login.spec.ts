import type { APIRequestContext } from '@playwright/test';
import { test, expect } from '../../fixtures/test';
import { createAuthHeaders, type Credentials } from '../../utils/customer';

const WRONG_PASSWORD = 'Senha-errada-1!';

function login(request: APIRequestContext, credentials: Credentials) {
  return request.post('/users/login', { data: credentials });
}

test('LOG-03: a resposta não revela se o e-mail existe', async ({ request, customer }) => {
  const wrongPassword = await login(request, { ...customer, password: WRONG_PASSWORD });
  const unknownEmail = await login(request, {
    email: `inexistente.${customer.email}`,
    password: WRONG_PASSWORD,
  });

  expect(wrongPassword.status()).toBe(401);
  expect(unknownEmail.status()).toBe(401);
  expect(await unknownEmail.json()).toEqual(await wrongPassword.json());
});

for (const route of ['/users/me', '/invoices', '/messages']) {
  test(`LOG-08: GET ${route} exige um token válido`, async ({ request }) => {
    const withoutToken = await request.get(route);
    const invalidToken = await request.get(route, {
      headers: { Authorization: 'Bearer token-invalido' },
    });

    expect(withoutToken.status()).toBe(401);
    expect(invalidToken.status()).toBe(401);
  });
}

test('LOG-09: o token deixa de valer após o logout', async ({ request, customerToken }) => {
  const headers = createAuthHeaders(customerToken);

  // Prova que o token funcionava antes. Sem isso, um token quebrado também daria 401 no fim.
  expect((await request.get('/users/me', { headers })).status()).toBe(200);

  expect((await request.get('/users/logout', { headers })).status()).toBe(200);

  expect((await request.get('/users/me', { headers })).status()).toBe(401);
});

test(
  'LOG-15: o token encerrado continua inválido depois que um produto é criado (BUG-29)',
  { tag: ['@extended', '@known-defect'] },
  async ({ request, customerToken, createProduct }) => {
    const headers = createAuthHeaders(customerToken);
    expect((await request.get('/users/logout', { headers })).status()).toBe(200);
    expect((await request.get('/users/me', { headers })).status(), 'após o logout').toBe(401);

    await createProduct({ stock: 1 });

    const response = await request.get('/users/me', { headers });
    expect(response.status(), 'após criar um produto').toBe(401);
  },
);

test('LOG-10: três senhas erradas bloqueiam a conta', async ({ request, customer }) => {
  const wrongCredentials = { ...customer, password: WRONG_PASSWORD };

  for (const attempt of [1, 2, 3]) {
    const response = await login(request, wrongCredentials);
    expect(response.status(), `tentativa ${attempt}`).toBe(401);
  }

  expect((await login(request, wrongCredentials)).status(), '4ª tentativa').toBe(423);
  expect((await login(request, customer)).status(), 'senha correta após o bloqueio').toBe(423);
});

test(
  'LOG-07: e-mail e senha com 300 caracteres não causam erro interno',
  { tag: '@extended' },
  async ({ request }) => {
    const response = await login(request, {
      email: `${'a'.repeat(288)}@example.com`,
      password: 'a'.repeat(300),
    });

    expect(response.status()).toBe(401);
  },
);
