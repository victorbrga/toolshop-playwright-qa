# ADR 0002: @playwright/test como framework de testes

- Status: Aceito
- Data: 2026-12-26

## Contexto
O projeto cobre UI e API e roda em vários navegadores. Precisamos de runner,
asserções, paralelismo, fixtures e diagnóstico de falhas (trace) sem montar
tudo com bibliotecas separadas.

## Decisão
Usar o `@playwright/test`, na versão estável mais recente, como runner,
biblioteca de asserções e cliente HTTP para os testes de API (`request`).

## Alternativas consideradas
- Cypress: já conhecido, mas roda dentro do navegador, não controla múltiplas
  abas, não suporta WebKit de forma estável e a paralelização depende do
  Cypress Cloud.
- Playwright como biblioteca + Jest/Mocha: mais peças para integrar e sem
  fixtures, trace e auto-waiting das asserções nativas.

## Consequências
- Um único framework para UI e API, com fixtures e asserções web-first.
- Trace Viewer disponível para analisar falhas do CI.
- Alguns conceitos mudam para quem vem do Cypress (async/await explícito,
  locators em vez de comandos encadeados).
