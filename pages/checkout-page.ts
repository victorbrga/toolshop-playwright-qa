import type { Locator, Page } from '@playwright/test';

export class CheckoutPage {
  readonly proceedButton: Locator;
  readonly streetInput: Locator;
  readonly paymentMethodSelect: Locator;
  readonly confirmButton: Locator;
  readonly paymentApproved: Locator;
  readonly orderConfirmation: Locator;

  constructor(private readonly page: Page) {
    this.proceedButton = page.getByRole('button', { name: 'Proceed to checkout' });
    this.streetInput = page.getByLabel('Street');
    this.paymentMethodSelect = page.getByLabel('Payment method');
    this.confirmButton = page.getByRole('button', { name: 'Confirm' });
    this.paymentApproved = page.getByText('Payment was successful');
    this.orderConfirmation = page.getByText('Thanks for your order!');
  }

  async goto() {
    await this.page.goto('/checkout');
  }

  async gotoWithCart(cartId: string) {
    await this.page.addInitScript((id) => sessionStorage.setItem('cart_id', id), cartId);
    await this.goto();
  }

  /** Carrinho, login e endereço. O endereço vem do cadastro do cliente. */
  async goToPayment() {
    await this.proceedButton.click();
    await this.proceedButton.click();
    await this.proceedButton.click();
  }

  /** O primeiro clique em "Confirm" só valida o pagamento; o segundo fecha o pedido. */
  async checkPayment() {
    await this.paymentMethodSelect.selectOption('Cash on Delivery');
    await this.confirmButton.click();
  }

  async payOnDelivery() {
    await this.checkPayment();
    await this.paymentApproved.waitFor();
    await this.confirmButton.click();
  }
}
