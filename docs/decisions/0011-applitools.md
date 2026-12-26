# ADR 0011: Applitools para testes visuais

- Status: Proposto (avaliação opcional na Etapa 8b)
- Data: 2026-12-26

## Contexto
Algumas telas (home e checkout) têm alto risco visual. A comparação de
screenshots pixel a pixel acusa diferenças irrelevantes (fontes, animações,
anti-aliasing) e gera falsos positivos.

## Decisão
Usar o SDK oficial do Applitools para Playwright em uma ou duas telas críticas,
com a chave em variável de ambiente e GitHub Secrets.

## Alternativas consideradas
- `toHaveScreenshot()` nativo do Playwright: gratuito, mas sensível a ruído e
  dependente do sistema operacional que gerou a baseline.

## Consequências
- Comparação visual que ignora ruído e destaca mudanças relevantes.
- Depende de conta externa e dos limites do plano gratuito; por isso não é
  requisito obrigatório da esteira.
- Sem a chave configurada, o teste visual é pulado, nunca quebra a esteira.
