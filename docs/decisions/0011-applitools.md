# ADR 0011: Applitools para testes visuais

[English version](../en/decisions/0011-applitools.md)

- Status: Descartado
- Data: 2026-12-26

## Contexto
Algumas telas (home e checkout) têm risco visual. A comparação de screenshots
pixel a pixel acusa diferenças irrelevantes (fontes, animações, anti-aliasing),
e o Applitools usa IA para ignorar esse ruído.

## Decisão
Não usar o Applitools. Os maiores riscos encontrados na exploração estão nas
regras de negócio (estoque, pedido duplicado, cobrança), e não na aparência.

## Alternativas consideradas
- Applitools em uma ou duas telas: conta externa, chave e limites de plano para
  manter uma cobertura muito pequena.
- `toHaveScreenshot()` nativo do Playwright: gratuito e suficiente se o risco
  visual crescer, com a baseline gerada no mesmo ambiente da esteira.

## Consequências
- Menos uma dependência externa e uma chave para proteger.
- Mudanças apenas visuais não são detectadas pela suíte.
