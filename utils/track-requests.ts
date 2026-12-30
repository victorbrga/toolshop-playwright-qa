import type { Page } from '@playwright/test';

/** Registra as requisições que a tela enviar a partir daqui. A lista cresce durante o teste. */
export function trackRequests(page: Page, method: string, path: string): string[] {
  const sent: string[] = [];
  page.on('request', (request) => {
    if (request.method() === method && request.url().endsWith(path)) sent.push(request.url());
  });
  return sent;
}
