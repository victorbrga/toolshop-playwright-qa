import type { Locator, Page } from '@playwright/test';

export type Visitor = { firstName: string; lastName: string; email: string };

export class ContactPage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly subjectSelect: Locator;
  readonly messageInput: Locator;
  readonly attachmentInput: Locator;
  readonly sendButton: Locator;
  readonly alerts: Locator;

  constructor(private readonly page: Page) {
    this.firstNameInput = page.getByLabel('First name');
    this.lastNameInput = page.getByLabel('Last name');
    this.emailInput = page.getByLabel('Email address');
    this.subjectSelect = page.getByLabel('Subject');
    this.messageInput = page.getByLabel('Message');
    this.attachmentInput = page.getByLabel('Attachment');
    this.sendButton = page.getByRole('button', { name: 'Send' });
    this.alerts = page.getByRole('alert');
  }

  async goto() {
    await this.page.goto('/contact');
  }

  async fillVisitor({ firstName, lastName, email }: Visitor) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.emailInput.fill(email);
  }

  async attachFile(name: string, mimeType: string, content = '') {
    await this.attachmentInput.setInputFiles({ name, mimeType, buffer: Buffer.from(content) });
  }

  async fillMessage(message: string) {
    await this.subjectSelect.selectOption('Webmaster');
    await this.messageInput.fill(message);
  }

  async sendMessage(message: string) {
    await this.fillMessage(message);
    await this.sendButton.click();
  }
}
