import type { Page } from '@playwright/test';
import { test, expect } from '../../fixtures/test';
import { createAuthHeaders } from '../../utils/customer';
import { env } from '../../utils/env';

const MIN_LENGTH = 50;
const VALID_MESSAGE = 'Gostaria de saber o prazo de entrega do meu último pedido.';
const CONFIRMATION = 'Thanks for your message!';

function trackSentMessages(page: Page) {
  const sentMessages: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('/messages') && request.method() === 'POST') {
      sentMessages.push(request.url());
    }
  });
  return sentMessages;
}

test('CTT-01: cliente logado envia uma mensagem', async ({
  customerContactPage,
  customerToken,
  request,
}) => {
  await customerContactPage.sendMessage(VALID_MESSAGE);

  await expect(customerContactPage.alerts).toContainText(CONFIRMATION);

  // A confirmação na tela não prova que a mensagem foi gravada. A API prova.
  const response = await request.get(`${env.apiUrl}/messages`, {
    headers: createAuthHeaders(customerToken),
  });
  const { data } = await response.json();
  expect(data).toHaveLength(1);
  expect(data[0]).toMatchObject({ subject: 'webmaster', message: VALID_MESSAGE });
});

test(
  'CTT-02: visitante envia uma mensagem',
  { tag: '@extended' },
  async ({ page, contactPage }) => {
    const savedMessage = page.waitForResponse(
      (response) => response.url().endsWith('/messages') && response.request().method() === 'POST',
    );

    await contactPage.fillVisitor({
      firstName: 'Ana',
      lastName: 'Souza',
      email: 'ana.souza@example.com',
    });
    await contactPage.sendMessage(VALID_MESSAGE);

    await expect(contactPage.alerts).toContainText(CONFIRMATION);
    expect(await (await savedMessage).json()).toMatchObject({
      name: 'Ana Souza',
      email: 'ana.souza@example.com',
      subject: 'webmaster',
      message: VALID_MESSAGE,
    });
  },
);

test(
  'CTT-03: campos obrigatórios vazios são sinalizados',
  { tag: '@extended' },
  async ({ contactPage }) => {
    await contactPage.sendButton.click();

    await expect(contactPage.alerts).toHaveText([
      'First name is required',
      'Last name is required',
      'Email is required',
      'Subject is required',
      'Message is required',
    ]);
  },
);

test(
  'CTT-04: e-mail inválido do visitante é recusado',
  { tag: '@extended' },
  async ({ page, contactPage }) => {
    const sentMessages = trackSentMessages(page);

    await contactPage.fillVisitor({
      firstName: 'Ana',
      lastName: 'Souza',
      email: 'ana-sem-arroba',
    });
    await contactPage.sendMessage(VALID_MESSAGE);

    await expect(contactPage.alerts).toHaveText(['Email format is invalid']);
    expect(sentMessages).toEqual([]);
  },
);

test(
  'CTT-05: anexo que não é .txt é recusado',
  { tag: '@extended' },
  async ({ page, customerContactPage }) => {
    const sentMessages = trackSentMessages(page);

    await customerContactPage.attachFile('nota.pdf', 'application/pdf');
    await customerContactPage.sendMessage(VALID_MESSAGE);

    await expect(customerContactPage.alerts).toHaveText(['File should have a txt extension.']);
    expect(sentMessages).toEqual([]);
  },
);

test(
  'CTT-06: anexo .txt com conteúdo é recusado',
  { tag: '@extended' },
  async ({ page, customerContactPage }) => {
    const sentMessages = trackSentMessages(page);

    await customerContactPage.attachFile('nota.txt', 'text/plain', 'conteúdo');
    await customerContactPage.sendMessage(VALID_MESSAGE);

    await expect(customerContactPage.alerts).toHaveText(['File should be empty.']);
    expect(sentMessages).toEqual([]);
  },
);

test(
  'CTT-07: mensagem só com espaços exibe erro (BUG-06)',
  { tag: '@known-defect' },
  async ({ customerContactPage }) => {
    await customerContactPage.sendMessage(' '.repeat(MIN_LENGTH));

    await expect(customerContactPage.alerts).toBeVisible();
  },
);

test('CTT-08: mensagem com 49 caracteres é recusada na tela', async ({ customerContactPage }) => {
  await customerContactPage.sendMessage('a'.repeat(MIN_LENGTH - 1));

  await expect(customerContactPage.alerts).toHaveText('Message must be minimal 50 characters');
});

test('CTT-08: mensagem com 50 caracteres é enviada', async ({ customerContactPage }) => {
  await customerContactPage.sendMessage('a'.repeat(MIN_LENGTH));

  await expect(customerContactPage.alerts).toContainText(CONFIRMATION);
});

test(
  'CTT-10: acentos e emoji no nome são preservados',
  { tag: '@extended' },
  async ({ page, contactPage, request, adminToken }) => {
    const savedMessage = page.waitForResponse(
      (response) => response.url().endsWith('/messages') && response.request().method() === 'POST',
    );

    await contactPage.fillVisitor({
      firstName: 'João',
      lastName: 'Ñandú 🔧',
      email: 'joao@example.com',
    });
    await contactPage.sendMessage(VALID_MESSAGE);
    await expect(contactPage.alerts).toContainText(CONFIRMATION);

    const { id } = await (await savedMessage).json();
    const response = await request.get(`${env.apiUrl}/messages/${id}`, {
      headers: createAuthHeaders(adminToken),
    });
    expect((await response.json()).name).toBe('João Ñandú 🔧');
  },
);

test(
  'CTT-11: HTML na mensagem aparece como texto para o administrador',
  { tag: '@extended' },
  async ({ page, request, adminToken }) => {
    const html = '<h4>Título injetado</h4><img src="x" alt="Imagem injetada">';
    const response = await request.post(`${env.apiUrl}/messages`, {
      data: { name: 'Ana Souza', email: 'ana@example.com', subject: 'webmaster', message: html },
    });
    const { id } = await response.json();

    await page.addInitScript((token) => localStorage.setItem('auth-token', token), adminToken);
    await page.goto(`/admin/messages/${id}`);

    await expect(page.getByText(html)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Título injetado' })).toHaveCount(0);
    await expect(page.getByRole('img', { name: 'Imagem injetada' })).toHaveCount(0);
  },
);

test(
  'CTT-12: clique duplo em "Send" envia uma só mensagem (BUG-15)',
  { tag: ['@extended', '@known-defect'] },
  async ({ page, customerContactPage, customerToken, request }) => {
    const sentMessages = trackSentMessages(page);

    await customerContactPage.fillMessage(VALID_MESSAGE);
    await customerContactPage.sendButton.dblclick();
    await expect(customerContactPage.alerts).toContainText(CONFIRMATION);

    expect(sentMessages).toHaveLength(1);
    const response = await request.get(`${env.apiUrl}/messages`, {
      headers: createAuthHeaders(customerToken),
    });
    expect((await response.json()).total).toBe(1);
  },
);
