import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/login-page';
import { createCustomer, getToken, type Credentials } from '../utils/customer';

type Fixtures = {
  /** Tela de login já aberta. */
  loginPage: LoginPage;
  /** Cliente novo, criado pela API só para este teste. */
  customer: Credentials;
  /** Token de acesso do `customer`. */
  customerToken: string;
};

/** O `test` do projeto: o do Playwright, mais as fixtures acima. Cada uma só roda se o teste a pedir. */
export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },

  customer: async ({ request }, use) => {
    await use(await createCustomer(request));
  },

  customerToken: async ({ request, customer }, use) => {
    await use(await getToken(request, customer));
  },
});

export { expect } from '@playwright/test';
