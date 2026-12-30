import type { Page, Route } from '@playwright/test';

/** Libera uma chamada segurada com `page.route` e espera a tela refletir a resposta. */
export async function releaseResponse(page: Page, route: Route) {
  const response = page.waitForResponse((received) => received.request() === route.request());
  await route.continue();
  await (await response).finished();
  // Sem isto, a verificação seguinte poderia passar antes de a tela mudar.
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
}
