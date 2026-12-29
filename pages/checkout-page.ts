import type { Locator, Page } from '@playwright/test';

export class CheckoutPage {
  readonly proceedButton: Locator;
  readonly paymentMethodSelect: Locator;
  readonly checkPaymentButton: Locator;
  readonly confirmButton: Locator;
  readonly orderConfirmation: Locator;

  constructor(page: Page) {
    this.proceedButton = page.getByRole('button', { name: 'Proceed to checkout' });
    this.paymentMethodSelect = page.getByLabel('Payment method');
    this.checkPaymentButton = page.getByRole('button', { name: 'Check payment' });
    this.confirmButton = page.getByRole('button', { name: 'Confirm' });
    this.orderConfirmation = page.getByText('Thanks for your order!');
  }

  /** Carrinho, login e endereço. O endereço vem do cadastro do cliente. */
  async goToPayment() {
    await this.proceedButton.click();
    await this.proceedButton.click();
    await this.proceedButton.click();
  }

  async payOnDelivery() {
    await this.paymentMethodSelect.selectOption('Cash on Delivery');
    await this.checkPaymentButton.click();
    await this.confirmButton.click();
  }
}
