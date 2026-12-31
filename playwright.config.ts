import { defineConfig, devices } from '@playwright/test';
import { env } from './utils/env';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  globalSetup: './utils/check-toolshop.ts',
  fullyParallel: true,
  // Impede que um test.only esquecido esconda o resto da suíte na esteira.
  forbidOnly: isCI,
  // Na esteira, a repetição só serve para gravar o trace: `test:ci` reprova quem passa apenas nela.
  retries: isCI ? 2 : 0,
  // Um teste por vez: criar um produto apaga todo o cache do Toolshop, e uma requisição
  // simultânea pode receber 401 mesmo com um token válido.
  workers: 1,
  // A tela do Toolshop roda em modo de desenvolvimento e demora mais que os 5 s padrão para carregar.
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    // Só na esteira: o Allure mostra a evolução entre execuções, e no PC não há histórico.
    ...(isCI ? [['allure-playwright'] as const] : []),
  ],
  use: {
    actionTimeout: 15_000,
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
