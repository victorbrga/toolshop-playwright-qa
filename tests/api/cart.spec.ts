import { test, expect } from '../../fixtures/test';
import { addToCart, getCartItems } from '../../utils/order';

const MAX_QUANTITY = 99;

test(
  'CMP-03: API recusa produto sem estoque (BUG-01)',
  { tag: '@known-defect' },
  async ({ request, cartId, createProduct }) => {
    const product = await createProduct({ stock: 0 });

    const response = await addToCart(request, cartId, product.id, 1);

    expect(response.status()).toBe(422);
    expect(await getCartItems(request, cartId)).toEqual([]);
  },
);

for (const quantity of [-1, 1.5]) {
  test(`CMP-06: quantidade ${quantity} é recusada`, async ({ request, cartId, createProduct }) => {
    const product = await createProduct({ stock: 10 });
    expect((await addToCart(request, cartId, product.id, 2)).status()).toBe(200);

    const response = await addToCart(request, cartId, product.id, quantity);

    expect(response.status()).toBe(422);
    expect(await getCartItems(request, cartId)).toMatchObject([{ quantity: 2 }]);
  });
}

for (const quantity of [1, MAX_QUANTITY]) {
  test(`CMP-07: quantidade ${quantity} é aceita`, async ({ request, cartId, createProduct }) => {
    const product = await createProduct({ stock: MAX_QUANTITY + 1 });

    const response = await addToCart(request, cartId, product.id, quantity);

    expect(response.status()).toBe(200);
    expect(await getCartItems(request, cartId)).toMatchObject([{ quantity }]);
  });
}

for (const quantity of [0, MAX_QUANTITY + 1]) {
  test(`CMP-07: quantidade ${quantity} é recusada`, async ({ request, cartId, createProduct }) => {
    // Estoque de sobra: a recusa precisa vir do limite de quantidade, não da falta de produto.
    const product = await createProduct({ stock: MAX_QUANTITY + 1 });

    const response = await addToCart(request, cartId, product.id, quantity);

    expect(response.status()).toBe(422);
    expect(await getCartItems(request, cartId)).toEqual([]);
  });
}

test(
  'CMP-08: adições repetidas respeitam o limite de 99 (BUG-02)',
  { tag: '@known-defect' },
  async ({ request, cartId, createProduct }) => {
    const product = await createProduct({ stock: 200 });

    expect((await addToCart(request, cartId, product.id, 60)).status(), '1ª adição').toBe(200);
    const secondAddition = await addToCart(request, cartId, product.id, 60);

    expect([400, 422], '2ª adição').toContain(secondAddition.status());
    expect(await getCartItems(request, cartId)).toMatchObject([{ quantity: 60 }]);
  },
);

test(
  'CMP-23: apenas um "Thor Hammer" por carrinho',
  { tag: '@extended' },
  async ({ request, cartId }) => {
    // Produto do seed: a API aplica esta regra pelo nome do produto.
    const search = await request.get('/products/search', { params: { q: 'Thor Hammer' } });
    const { data } = await search.json();
    const [thorHammer] = data;

    expect((await addToCart(request, cartId, thorHammer.id, 1)).status(), '1ª unidade').toBe(200);
    expect((await addToCart(request, cartId, thorHammer.id, 1)).status(), '2ª unidade').toBe(400);
    expect(await getCartItems(request, cartId)).toMatchObject([{ quantity: 1 }]);
  },
);

test(
  'CMP-25: a quantidade não pode passar do estoque (BUG-20)',
  { tag: '@known-defect' },
  async ({ request, cartId, createProduct }) => {
    const product = await createProduct({ stock: 3 });

    expect((await addToCart(request, cartId, product.id, 4)).status(), '4 unidades').toBe(422);
    expect((await addToCart(request, cartId, product.id, 3)).status(), '3 unidades').toBe(200);
    expect(await getCartItems(request, cartId)).toMatchObject([{ quantity: 3 }]);
  },
);
