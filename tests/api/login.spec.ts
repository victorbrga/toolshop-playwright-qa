import { test, expect, type APIRequestContext } from '@playwright/test';
import { createCustomer, type Credentials } from '../../fixtures/customer';

const WRONG_PASSWORD = 'Senha-errada-1!';

function login(request: APIRequestContext, credentials: Credentials) {
  return request.post('/users/login', { data: credentials });
}

test('LOG-03: a resposta não revela se o e-mail existe', async ({ request }) => {
  const customer = await createCustomer(request);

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

test('LOG-09: o token deixa de valer após o logout', async ({ request }) => {
  const customer = await createCustomer(request);
  const { access_token } = await (await login(request, customer)).json();
  const headers = { Authorization: `Bearer ${access_token}` };

  // Prova que o token funcionava antes. Sem isso, um token quebrado também daria 401 no fim.
  expect((await request.get('/users/me', { headers })).status()).toBe(200);

  expect((await request.get('/users/logout', { headers })).status()).toBe(200);

  expect((await request.get('/users/me', { headers })).status()).toBe(401);
});

test('LOG-10: três senhas erradas bloqueiam a conta', async ({ request }) => {
  const customer = await createCustomer(request);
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
