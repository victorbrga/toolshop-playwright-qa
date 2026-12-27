import { test, expect } from '@playwright/test';
import { createCustomer, getToken } from '../../fixtures/customer';
import { env } from '../../fixtures/env';

test('LOG-01: credenciais válidas levam à área da conta', async ({ page }) => {
  await page.goto('/auth/login');
  await page.getByLabel('Email address').fill(env.customer.email);
  await page.getByRole('textbox', { name: 'Password' }).fill(env.customer.password);
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Jane Doe' })).toBeVisible();
});

test('LOG-02: senha inválida é recusada', async ({ page, request }) => {
  // Cliente próprio: três senhas erradas bloqueiam a conta e afetariam os outros testes.
  const customer = await createCustomer(request);

  await page.goto('/auth/login');
  await page.getByLabel('Email address').fill(customer.email);
  await page.getByRole('textbox', { name: 'Password' }).fill('Senha-errada-1!');
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page.getByText('Invalid email or password')).toBeVisible();
  await expect(page).toHaveURL(/\/auth\/login$/);
  expect(await page.evaluate(() => localStorage.getItem('auth-token'))).toBeNull();
});

test('LOG-04: campos vazios são sinalizados', async ({ page }) => {
  await page.goto('/auth/login');
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page.getByText('Email is required')).toBeVisible();
  await expect(page.getByLabel('Email address')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Password is required')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Password' })).toHaveAttribute(
    'aria-invalid',
    'true',
  );
});

test(
  'LOG-05: e-mail com formato inválido não é enviado',
  { tag: '@extended' },
  async ({ page }) => {
    const loginRequests: string[] = [];
    page.on('request', (request) => {
      if (request.url().endsWith('/users/login')) loginRequests.push(request.method());
    });

    await page.goto('/auth/login');
    await page.getByLabel('Email address').fill('cliente-sem-arroba');
    await page.getByRole('textbox', { name: 'Password' }).fill('Qualquer-senha-1!');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByText('Email format is invalid')).toBeVisible();
    expect(loginRequests).toEqual([]);
  },
);

test('LOG-06: espaços em volta do e-mail são ignorados', { tag: '@extended' }, async ({ page }) => {
  await page.goto('/auth/login');
  await page.getByLabel('Email address').fill(`  ${env.customer.email}  `);
  await page.getByRole('textbox', { name: 'Password' }).fill(env.customer.password);
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page).toHaveURL(/\/account$/);
});

test('LOG-12: logout encerra a sessão na tela', { tag: '@extended' }, async ({ page, request }) => {
  const customer = await createCustomer(request);
  const token = await getToken(request, customer);

  // Grava o token uma única vez. Com addInitScript, a recarga do logout entraria na conta de novo.
  await page.goto('/auth/login');
  await page.evaluate((value) => localStorage.setItem('auth-token', value), token);
  await page.goto('/account');
  await page.goto('/account/profile');
  await expect(page.getByLabel('Email address')).toHaveValue(customer.email);

  await page.getByRole('button', { name: 'Cliente Teste' }).click();
  await page.getByText('Sign out').click();
  await expect(page).toHaveURL(/\/auth\/login$/);

  await page.goBack();

  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cliente Teste' })).toBeHidden();
});

test('LOG-13: login usando apenas o teclado', { tag: '@extended' }, async ({ page }) => {
  await page.goto('/auth/login');
  await page.getByLabel('Email address').focus();
  await page.keyboard.type(env.customer.email);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('textbox', { name: 'Password' })).toBeFocused();
  await page.keyboard.type(env.customer.password);
  // O primeiro Tab para no botão de mostrar a senha.
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Login' })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/account$/);
});

test.describe('Login em viewport mobile', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test(
    'LOG-14: credenciais válidas levam à área da conta',
    { tag: '@extended' },
    async ({ page }) => {
      await page.goto('/auth/login');
      await page.getByLabel('Email address').fill(env.customer.email);
      await page.getByRole('textbox', { name: 'Password' }).fill(env.customer.password);
      await page.getByRole('button', { name: 'Login' }).tap();

      await expect(page).toHaveURL(/\/account$/);
      await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible();
      await page.getByRole('button', { name: 'Toggle navigation' }).tap();
      await expect(page.getByRole('button', { name: 'Jane Doe' })).toBeVisible();
    },
  );
});
