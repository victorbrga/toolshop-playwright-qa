import { expect, test as base } from '@playwright/test';
import { CheckoutPage } from '../pages/checkout-page';
import { ContactPage } from '../pages/contact-page';
import { HomePage } from '../pages/home-page';
import { LoginPage } from '../pages/login-page';
import { ProductPage } from '../pages/product-page';
import { createCustomer, getToken, type Credentials } from '../utils/customer';
import { env } from '../utils/env';
import { addToCart, createCart, deleteCart, placeOrder, type Order } from '../utils/order';
import { createProduct, deleteProduct, type NewProduct, type Product } from '../utils/product';
import { signIn } from '../utils/session';

type Fixtures = {
  customer: Credentials;
  customerToken: string;
  adminToken: string;
  createProduct: (product: NewProduct) => Promise<Product>;
  cartId: string;
  filledCartId: string;
  order: Order;
  homePage: HomePage;
  loginPage: LoginPage;
  contactPage: ContactPage;
  customerContactPage: ContactPage;
  productPage: ProductPage;
  customerProductPage: ProductPage;
  checkoutPage: CheckoutPage;
  customerPaymentPage: CheckoutPage;
};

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

  // O mesmo carrinho de `cartId`, com 1 unidade de um produto em estoque.
  filledCartId: async ({ request, cartId, createProduct }, use) => {
    const product = await createProduct({ stock: 10 });
    const response = await addToCart(request, cartId, product.id, 1);
    expect(response.status(), 'produto no carrinho de teste').toBe(200);
    await use(cartId);
  },

  // Pedido feito pelo cliente de `customerToken`.
  order: async ({ request, customerToken, filledCartId }, use) => {
    const response = await placeOrder(request, customerToken, filledCartId);
    expect(response.status(), 'criação do pedido de teste').toBe(201);
    await use(await response.json());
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
    { page, customerToken, filledCartId, checkoutPage },
    use,
    testInfo,
  ) => {
    // Preparo longo: perto do limite de 30 s com o Toolshop no Docker.
    testInfo.slow();
    await signIn(page, customerToken);
    await checkoutPage.gotoWithCart(filledCartId);
    await checkoutPage.goToPayment();
    await use(checkoutPage);
  },
});

export { expect };
