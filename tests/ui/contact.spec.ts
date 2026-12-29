import { test, expect } from '../../fixtures/test';
import { env } from '../../utils/env';

const MIN_LENGTH = 50;
const VALID_MESSAGE = 'Gostaria de saber o prazo de entrega do meu último pedido.';
const CONFIRMATION = 'Thanks for your message!';

test('CTT-01: cliente logado envia uma mensagem', async ({
  customerContactPage,
  customerToken,
  request,
}) => {
  await customerContactPage.sendMessage(VALID_MESSAGE);

  await expect(customerContactPage.alerts).toContainText(CONFIRMATION);

  // A confirmação na tela não prova que a mensagem foi gravada. A API prova.
  const response = await request.get(`${env.apiUrl}/messages`, {
    headers: { Authorization: `Bearer ${customerToken}` },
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
    const sentMessages: string[] = [];
    page.on('request', (request) => {
      if (request.url().endsWith('/messages')) sentMessages.push(request.method());
    });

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
