import type { Locator, Page } from '@playwright/test';

export class CheckoutPage {
  readonly proceedButton: Locator;
  readonly streetInput: Locator;
  readonly paymentMethodSelect: Locator;
  readonly checkPaymentButton: Locator;
  readonly confirmButton: Locator;
  readonly orderConfirmation: Locator;

  constructor(private readonly page: Page) {
    this.proceedButton = page.getByRole('button', { name: 'Proceed to checkout' });
    this.streetInput = page.getByLabel('Street');
    this.paymentMethodSelect = page.getByLabel('Payment method');
    this.checkPaymentButton = page.getByRole('button', { name: 'Check payment' });
    this.confirmButton = page.getByRole('button', { name: 'Confirm' });
    this.orderConfirmation = page.getByText('Thanks for your order!');
  }

  async goto() {
    await this.page.goto('/checkout');
  }

  /** Carrinho, login e endereço. O endereço vem do cadastro do cliente. */
  async goToPayment() {
    await this.proceedButton.click();
    await this.proceedButton.click();
    await this.proceedButton.click();
  }

  async checkPayment() {
    await this.paymentMethodSelect.selectOption('Cash on Delivery');
    await this.checkPaymentButton.click();
  }

  async payOnDelivery() {
    await this.checkPayment();
    await this.confirmButton.click();
  }
}
