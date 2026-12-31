# Registro de decisões (ADRs)

[English version](../en/decisions/README.md)

Um ADR (Architecture Decision Record) registra **uma** decisão técnica: o contexto,
o que foi decidido, as alternativas e as consequências. O objetivo é que qualquer
pessoa entenda **por que** o projeto é como é, sem depender da memória de quem decidiu.

## Regras

- Um arquivo por decisão, numerado em sequência (`0001-...md`).
- Curto: se passar de uma página, provavelmente são duas decisões.
- Se a decisão for trocada, crie um novo ADR que **substitui** o antigo e marque-o como
  `Substituído por ADR-XXXX`. Ajustes que mantêm a decisão são feitos no próprio ADR, com a data.
- Status possíveis: `Proposto`, `Aceito`, `Substituído`, `Descartado`.

## Índice

| ADR | Decisão | Status |
|---|---|---|
| [0001](0001-typescript-strict.md) | TypeScript em modo `strict` | Aceito |
| [0002](0002-playwright-test.md) | `@playwright/test` como framework | Aceito |
| [0003](0003-toolshop-as-target.md) | Toolshop como aplicação alvo | Aceito |
| [0004](0004-toolshop-in-docker.md) | Toolshop em Docker, local e no CI | Aceito |
| [0005](0005-node-26-lts.md) | Node.js 26 (LTS ativo) | Aceito |
| [0006](0006-eslint-prettier.md) | ESLint com `eslint-plugin-playwright` e Prettier | Aceito |
| [0007](0007-reporting.md) | Relatório HTML nativo e Allure para histórico | Aceito |
| [0008](0008-github-actions.md) | GitHub Actions como CI/CD | Aceito |
| [0009](0009-playwright-mcp.md) | Playwright MCP em desenvolvimento | Aceito |
| [0010](0010-test-agents.md) | Test Agents do Playwright | Aceito |
| [0011](0011-applitools.md) | Applitools para testes visuais | Descartado |

## Modelo

```markdown
# ADR XXXX: Título curto da decisão

- Status: Proposto | Aceito | Substituído por ADR-YYYY | Descartado
- Data: AAAA-MM-DD

## Contexto
Qual problema ou força motivou a decisão.

## Decisão
O que foi decidido, em uma ou duas frases.

## Alternativas consideradas
- Opção A: por que não.

## Consequências
O que fica melhor, o que fica pior e o que passa a ser obrigatório.
```
