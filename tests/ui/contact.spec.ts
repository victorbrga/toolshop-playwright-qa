import { test, expect, type Page } from '@playwright/test';
import { createCustomer, getToken } from '../../fixtures/customer';
import { env } from '../../fixtures/env';

const MIN_LENGTH = 50;

test.describe('Contato com cliente logado', () => {
  let token: string;

  test.beforeEach(async ({ page, request }) => {
    token = await getToken(request, await createCustomer(request));
    // Entra com o token pronto: o login pela tela já é coberto pelo LOG-01.
    await page.addInitScript((value) => localStorage.setItem('auth-token', value), token);

    await page.goto('/contact');
    await expect(page.getByText('Hello Cliente Teste')).toBeVisible();
  });

  async function sendMessage(page: Page, message: string) {
    await page.getByLabel('Subject').selectOption('Webmaster');
    await page.getByLabel('Message').fill(message);
    await page.getByRole('button', { name: 'Send' }).click();
  }

  test('CTT-01: cliente logado envia uma mensagem', async ({ page, request }) => {
    const message = 'Gostaria de saber o prazo de entrega do meu último pedido.';

    await sendMessage(page, message);

    await expect(page.getByRole('alert')).toContainText('Thanks for your message!');

    // A confirmação na tela não prova que a mensagem foi gravada. A API prova.
    const response = await request.get(`${env.apiUrl}/messages`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const { data } = await response.json();
    expect(data).toHaveLength(1);
    expect(data[0]).toMatchObject({ subject: 'webmaster', message });
  });

  test('CTT-08: mensagem com 49 caracteres é recusada na tela', async ({ page }) => {
    await sendMessage(page, 'a'.repeat(MIN_LENGTH - 1));

    await expect(page.getByRole('alert')).toHaveText('Message must be minimal 50 characters');
  });

  test('CTT-08: mensagem com 50 caracteres é enviada', async ({ page }) => {
    await sendMessage(page, 'a'.repeat(MIN_LENGTH));

    await expect(page.getByRole('alert')).toContainText('Thanks for your message!');
  });

  test(
    'CTT-07: mensagem só com espaços exibe erro (BUG-06)',
    { tag: '@known-defect' },
    async ({ page }) => {
      await sendMessage(page, ' '.repeat(MIN_LENGTH));

      await expect(page.getByRole('alert')).toBeVisible();
    },
  );
});
