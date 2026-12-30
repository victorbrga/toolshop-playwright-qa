import { test as base, type Page } from '@playwright/test';
import { CheckoutPage } from '../pages/checkout-page';
import { ContactPage } from '../pages/contact-page';
import { HomePage } from '../pages/home-page';
import { LoginPage } from '../pages/login-page';
import { ProductPage } from '../pages/product-page';
import { createCustomer, getToken, type Credentials } from '../utils/customer';
import { env } from '../utils/env';
import { addToCart, createCart, deleteCart } from '../utils/order';
import { createProduct, deleteProduct, type NewProduct, type Product } from '../utils/product';

type Fixtures = {
  customer: Credentials;
  customerToken: string;
  adminToken: string;
  createProduct: (product: NewProduct) => Promise<Product>;
  cartId: string;
  homePage: HomePage;
  loginPage: LoginPage;
  contactPage: ContactPage;
  customerContactPage: ContactPage;
  productPage: ProductPage;
  customerProductPage: ProductPage;
  checkoutPage: CheckoutPage;
  customerPaymentPage: CheckoutPage;
};

/** Entra com o token pronto: o login pela tela já é coberto pelo LOG-01. */
function signIn(page: Page, token: string) {
  return page.addInitScript((value) => localStorage.setItem('auth-token', value), token);
}

export const test = base.extend<Fixtures>({
  customer: async ({ request }, use) => {
    await use(await createCustomer(request));
  },

  customerToken: async ({ request, customer }, use) => {
    await use(await getToken(request, customer));
  },

  adminToken: async ({ request }, use) => {
    await use(await getToken(request, env.admin));
  },

  createProduct: async ({ request, adminToken }, use) => {
    const productIds: string[] = [];

    await use(async (product) => {
      const created = await createProduct(request, adminToken, product);
      productIds.push(created.id);
      return created;
    });

    for (const id of productIds) await deleteProduct(request, adminToken, id);
  },

  cartId: async ({ request, createProduct }, use) => {
    // Só pela ordem da limpeza, que é inversa: a API não apaga produto que está em um carrinho.
    void createProduct;

    const cartId = await createCart(request);
    await use(cartId);
    await deleteCart(request, cartId);
  },

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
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

  customerContactPage: async ({ page, customerToken }, use) => {
    await signIn(page, customerToken);
    const contactPage = new ContactPage(page);
    await contactPage.goto();
    // O formulário só reconhece o cliente depois desta saudação.
    await page.getByText('Hello Cliente Teste').waitFor();
    await use(contactPage);
  },

  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },

  customerProductPage: async ({ page, customerToken }, use) => {
    await signIn(page, customerToken);
    await use(new ProductPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  // Cliente logado, com 1 produto no carrinho, na etapa de pagamento.
  customerPaymentPage: async (
    { page, request, customerToken, cartId, createProduct, checkoutPage },
    use,
    testInfo,
  ) => {
    // Preparo longo: perto do limite de 30 s com o Toolshop no Docker.
    testInfo.slow();
    const product = await createProduct({ stock: 10 });
    await addToCart(request, cartId, product.id, 1);
    await signIn(page, customerToken);
    await page.addInitScript((id) => sessionStorage.setItem('cart_id', id), cartId);
    await checkoutPage.goto();
    await checkoutPage.goToPayment();
    await use(checkoutPage);
  },
});

export { expect } from '@playwright/test';
