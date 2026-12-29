import { randomUUID } from 'node:crypto';
import { expect, type APIRequestContext } from '@playwright/test';
import { env } from './env';

export type Credentials = { email: string; password: string };

const ADDRESS = {
  street: 'Autarboulevard',
  house_number: '1',
  city: 'Stroe',
  state: 'Groningen',
  country: 'NL',
  postal_code: '1011AB',
};

/** Dados válidos e únicos, no formato que o cadastro espera. */
export function buildCustomerData() {
  const id = randomUUID();
  return {
    first_name: 'Cliente',
    last_name: 'Teste',
    address: ADDRESS,
    email: `cliente.${id}@example.com`,
    // A API recusa senhas vazadas, então a senha também precisa ser única.
    password: `Aa1!${id}`,
  };
}

/** Cria um cliente novo pela API, para o teste não depender de contas compartilhadas. */
export async function createCustomer(request: APIRequestContext): Promise<Credentials> {
  const data = buildCustomerData();

  const response = await request.post(`${env.apiUrl}/users/register`, {
    headers: { Accept: 'application/json' },
    data,
  });
  expect(response.status(), 'cadastro do cliente de teste').toBe(201);

  return { email: data.email, password: data.password };
}

/** Faz login pela API e devolve o token, para preparar testes que não são sobre o login. */
export async function getToken(
  request: APIRequestContext,
  credentials: Credentials,
): Promise<string> {
  const response = await request.post(`${env.apiUrl}/users/login`, { data: credentials });
  expect(response.status(), `login de ${credentials.email}`).toBe(200);

  const { access_token } = await response.json();
  return access_token;
}

export function createAuthHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}
