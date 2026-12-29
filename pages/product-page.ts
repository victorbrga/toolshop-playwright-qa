import type { Locator, Page } from '@playwright/test';

export class ProductPage {
  readonly quantityInput: Locator;
  readonly outOfStockMessage: Locator;
  readonly addToCartButton: Locator;
  readonly addedToCartMessage: Locator;
  readonly cartLink: Locator;

  constructor(private readonly page: Page) {
    this.quantityInput = page.getByRole('spinbutton', { name: 'Quantity' });
    this.outOfStockMessage = page.getByText('Out of stock');
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    this.addedToCartMessage = page.getByText('Product added to shopping cart.');
    this.cartLink = page.getByRole('link', { name: 'cart' });
  }

  async goto(productId: string) {
    await this.page.goto(`/product/${productId}`);
  }
}
