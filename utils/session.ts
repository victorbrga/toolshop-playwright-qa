import type { Page } from '@playwright/test';

/** Entra com o token pronto: o login pela tela já é coberto pelo LOG-01. */
export function signIn(page: Page, token: string) {
  return page.addInitScript((value) => localStorage.setItem('auth-token', value), token);
}
