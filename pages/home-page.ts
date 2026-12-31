import type { Locator, Page } from '@playwright/test';

export class HomePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly productNames: Locator;

  constructor(private readonly page: Page) {
    this.searchInput = page.getByRole('textbox', { name: 'Search' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    // Com texto, porque os cartões vazios do carregamento também são títulos.
    this.productNames = page.getByRole('heading', { level: 5 }).filter({ hasText: /\S/ });
  }

  async goto() {
    await this.page.goto('/');
  }

  /** Antes de a lista aparecer, a resposta dela pode sobrescrever o resultado da busca (BUG-26). */
  async waitForProductList() {
    // Qualquer produto serve: a loja não define a ordem da lista, e ela já mudou entre execuções.
    await this.productNames.first().waitFor();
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
