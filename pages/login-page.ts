import type { Locator, Page } from '@playwright/test';
import type { Credentials } from '../utils/customer';

/** Tela de login: onde estão os campos e como usá-los. As asserções ficam nos testes. */
export class LoginPage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  constructor(private readonly page: Page) {
    this.emailInput = page.getByLabel('Email address');
    // getByRole, porque getByLabel('Password') também encontraria o link "Forgot your Password?".
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.submitButton = page.getByRole('button', { name: 'Login' });
  }

  async goto() {
    await this.page.goto('/auth/login');
  }

  async login({ email, password }: Credentials) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}
