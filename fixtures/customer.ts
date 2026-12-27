import { randomUUID } from 'node:crypto';
import { expect, type APIRequestContext } from '@playwright/test';
import { env } from './env';

export type Credentials = { email: string; password: string };

/** Cria um cliente novo pela API, para o teste não depender de contas compartilhadas. */
export async function createCustomer(request: APIRequestContext): Promise<Credentials> {
  const id = randomUUID();
  // A API recusa senhas vazadas, então a senha também precisa ser única.
  const credentials = { email: `cliente.${id}@example.com`, password: `Aa1!${id}` };

  const response = await request.post(`${env.apiUrl}/users/register`, {
    headers: { Accept: 'application/json' },
    data: { first_name: 'Cliente', last_name: 'Teste', ...credentials },
  });
  expect(response.status(), 'cadastro do cliente de teste').toBe(201);

  return credentials;
}
