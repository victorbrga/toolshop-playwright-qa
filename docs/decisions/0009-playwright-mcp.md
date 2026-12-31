# ADR 0009: Playwright MCP em desenvolvimento

[English version](../en/decisions/0009-playwright-mcp.md)

- Status: Aceito
- Data: 2026-12-26

## Contexto
Antes de automatizar, é preciso entender a aplicação e encontrar locators
estáveis. O Playwright MCP permite que um assistente de IA controle um
navegador real e leia a árvore de acessibilidade da página.

## Decisão
Usar o Playwright MCP (`@playwright/mcp`) apenas em desenvolvimento, para
explorar o Toolshop e depurar locators. Ele nunca faz parte da esteira.

## Alternativas consideradas
- Exploração só manual com o DevTools e o codegen: funciona, mas é mais lenta
  para mapear vários fluxos.

## Consequências
- Exploração mais rápida e com foco em locators por papel (acessibilidade).
- Custo em tokens a cada sessão; não vale para rodar a suíte.
- Tudo que o MCP sugere é revisado e vira código determinístico.
