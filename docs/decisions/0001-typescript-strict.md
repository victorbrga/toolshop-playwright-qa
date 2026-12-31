# ADR 0001: TypeScript em modo strict

[English version](../en/decisions/0001-typescript-strict.md)

- Status: Aceito
- Data: 2026-12-26

## Contexto
Testes também são código e precisam de manutenção. Erros como passar um
argumento errado para um Page Object ou acessar um campo inexistente de uma
resposta de API só aparecem em tempo de execução em JavaScript puro.

## Decisão
Escrever todo o projeto em TypeScript com `strict: true` no `tsconfig.json`
e rodar `typecheck` no CI.

## Alternativas consideradas
- JavaScript: menos atrito inicial, mas sem verificação de tipos e com
  autocompletar pior.
- TypeScript sem `strict`: aceita `any` implícito e `null` não tratado, o que
  anula boa parte do ganho.

## Consequências
- Erros de contrato aparecem no editor e no CI, antes de rodar os testes.
- Tipos documentam Page Objects, fixtures e respostas de API.
- Exige tipar dados de teste e respostas, o que dá um pouco mais de trabalho.
