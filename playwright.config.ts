import { defineConfig, devices } from '@playwright/test';
import { env } from './utils/env';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  globalSetup: './utils/check-toolshop.ts',
  fullyParallel: true,
  // Impede que um test.only esquecido esconda o resto da suíte na esteira.
  forbidOnly: isCI,
  // Sem retry local: um teste instável precisa aparecer, não ser mascarado.
  retries: isCI ? 2 : 0,
  // Local: 1 worker, porque o Toolshop no Docker atende poucas requisições ao mesmo tempo.
  // No CI, cada job roda num ambiente isolado, então o paralelismo fica livre.
  workers: isCI ? undefined : 1,
  // A tela do Toolshop roda em modo de desenvolvimento e demora mais que os 5 s padrão para carregar.
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    trace: isCI ? 'on-first-retry' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'api',
      testDir: './tests/api',
      // Sem este header, a API responde a erros de validação com um redirect para HTML.
      use: { baseURL: env.apiUrl, extraHTTPHeaders: { Accept: 'application/json' } },
    },
    {
      name: 'chromium',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'], baseURL: env.baseUrl },
    },
  ],
});
