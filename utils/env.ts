/**
 * Único ponto que lê variáveis de ambiente.
 * Se uma variável obrigatória faltar, a suíte para aqui com uma mensagem clara,
 * em vez de falhar no meio de um teste com `undefined`.
 */
import { existsSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');

function readRequired(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Variável ${name} ausente. Defina-a no .env (modelo em .env.example).`);
  }
  return value;
}

export const env = {
  baseUrl: process.env.BASE_URL ?? 'http://localhost:4200',
  apiUrl: process.env.API_URL ?? 'http://localhost:8091',
  customer: {
    email: readRequired('TEST_CUSTOMER_EMAIL'),
    password: readRequired('TEST_CUSTOMER_PASSWORD'),
  },
  admin: {
    email: readRequired('TEST_ADMIN_EMAIL'),
    password: readRequired('TEST_ADMIN_PASSWORD'),
  },
} as const;
