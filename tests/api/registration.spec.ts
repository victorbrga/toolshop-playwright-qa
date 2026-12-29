import { randomBytes } from 'node:crypto';
import { test, expect } from '../../fixtures/test';
import { buildCustomerData, createAuthHeaders, getToken } from '../../utils/customer';

for (const { violation, password, error } of [
  { violation: 'com 7 caracteres', password: 'Aa1!xyz', error: /8 characters/ },
  { violation: 'sem maiúscula', password: 'aa1!wxyz', error: /uppercase/ },
  { violation: 'sem número', password: 'Aab!wxyz', error: /number/ },
  { violation: 'sem símbolo', password: 'Aa1bwxyz', error: /symbol/ },
]) {
  test(`REG-01: senha ${violation} é recusada`, async ({ request }) => {
    const response = await request.post('/users/register', {
      data: { ...buildCustomerData(), password },
    });

    expect(response.status()).toBe(422);
    expect(await response.json()).toEqual({ password: [expect.stringMatching(error)] });
  });
}

test('REG-01: senha com 8 caracteres válidos é aceita', async ({ request }) => {
  // Parte aleatória: a API recusa senhas que já vazaram na internet.
  const password = `Aa1!${randomBytes(3).toString('base64')}`;
  const customer = { ...buildCustomerData(), password };

  const response = await request.post('/users/register', { data: customer });

  expect(response.status()).toBe(201);
  await getToken(request, customer);
});

test('REG-02: e-mail já cadastrado é recusado e a conta original não muda', async ({
  request,
  customer,
}) => {
  const response = await request.post('/users/register', {
    data: { ...buildCustomerData(), email: customer.email },
  });

  expect(response.status()).toBe(409);
  expect(Object.keys(await response.json())).toEqual(['email']);
  await getToken(request, customer);
});

test(
  'REG-03: cadastro vazio aponta cada campo obrigatório',
  { tag: '@extended' },
  async ({ request }) => {
    const response = await request.post('/users/register', { data: {} });

    expect(response.status()).toBe(422);
    const required = [expect.stringMatching(/required/)];
    expect(await response.json()).toEqual({
      first_name: required,
      last_name: required,
      email: required,
      password: required,
    });
  },
);

test('REG-04: cadastro com perfil de administrador não concede privilégio', async ({ request }) => {
  const customer = { ...buildCustomerData(), role: 'admin' };
  expect((await request.post('/users/register', { data: customer })).status()).toBe(201);

  const headers = createAuthHeaders(await getToken(request, customer));
  const response = await request.get('/users', { headers });

  expect(response.status()).toBe(403);
});
