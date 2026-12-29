import { test as base } from '@playwright/test';
import { ContactPage } from '../pages/contact-page';
import { LoginPage } from '../pages/login-page';
import { createCustomer, getToken, type Credentials } from '../utils/customer';

type Fixtures = {
  customer: Credentials;
  customerToken: string;
  loginPage: LoginPage;
  contactPage: ContactPage;
  customerContactPage: ContactPage;
};

export const test = base.extend<Fixtures>({
  customer: async ({ request }, use) => {
    await use(await createCustomer(request));
  },

  customerToken: async ({ request, customer }, use) => {
    await use(await getToken(request, customer));
  },

  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },

  contactPage: async ({ page }, use) => {
    const contactPage = new ContactPage(page);
    await contactPage.goto();
    await use(contactPage);
  },

  // Entra com o token pronto: o login pela tela já é coberto pelo LOG-01.
  customerContactPage: async ({ page, customerToken }, use) => {
    await page.addInitScript((token) => localStorage.setItem('auth-token', token), customerToken);
    const contactPage = new ContactPage(page);
    await contactPage.goto();
    // O formulário só reconhece o cliente depois desta saudação.
    await page.getByText('Hello Cliente Teste').waitFor();
    await use(contactPage);
  },
});

export { expect } from '@playwright/test';
