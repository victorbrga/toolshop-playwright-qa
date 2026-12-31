# ADR 0010: Test Agents do Playwright

[English version](../en/decisions/0010-test-agents.md)

- Status: Aceito
- Data: 2026-12-26

## Contexto
O Playwright oferece agentes de IA (planner, generator e healer) que geram
planos de teste, criam testes e tentam corrigir testes quebrados.

## Decisão
Usar os Test Agents para gerar **um** fluxo novo depois que os fluxos críticos
já existirem escritos à mão, e comparar o resultado com o código do projeto.
O healer só é usado em falhas reais, com revisão humana.

## Alternativas consideradas
- Gerar toda a suíte com agentes: rápido, mas com risco de asserções fracas e
  locators fora do padrão do projeto.
- Não usar: perde a oportunidade de avaliar a ferramenta com critério.

## Consequências
- Todo teste gerado passa por revisão (asserções reais, locators por papel).
- Risco conhecido: o healer pode "consertar" um teste que falhou por um bug
  real e mascarar uma regressão. A análise fica em `docs/ai-agents.md`.
