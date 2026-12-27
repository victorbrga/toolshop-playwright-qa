import { test, expect } from '@playwright/test';
import { createCustomer } from '../../fixtures/customer';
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
