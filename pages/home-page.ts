import type { Locator, Page } from '@playwright/test';

export class HomePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;

  constructor(private readonly page: Page) {
    this.searchInput = page.getByRole('textbox', { name: 'Search' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
  }

  async goto() {
    await this.page.goto('/');
  }

  /** Antes de a lista aparecer, a resposta dela pode sobrescrever o resultado da busca (BUG-26). */
  async waitForProductList() {
    await this.page.getByRole('heading', { name: 'Combination Pliers' }).waitFor();
  }

  async search(term: string) {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  resultCount(total: number, term: string): Locator {
    const products = total === 1 ? 'product' : 'products';
    // Exato: "2 products found" também está dentro de "142 products found".
    return this.page.getByText(`${total} ${products} found for '${term}'`, { exact: true });
  }
}
