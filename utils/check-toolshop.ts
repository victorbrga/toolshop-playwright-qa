import { env } from './env';

/** Roda uma vez, antes da suíte: sem a loja no ar, todos os testes falhariam com erros de conexão. */
export default async function checkToolshop() {
  for (const url of [env.baseUrl, `${env.apiUrl}/status`]) {
    const isUp = await fetch(url, { signal: AbortSignal.timeout(15_000) })
      .then((response) => response.ok)
      .catch(() => false);

    if (!isUp) {
      throw new Error(`O Toolshop não respondeu em ${url}. Ligue a loja com "npm run toolshop".`);
    }
  }
}
