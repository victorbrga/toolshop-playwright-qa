# ADR 0007: Relatório HTML nativo, Allure depois

- Status: Proposto (Allure será avaliado na Etapa 7)
- Data: 2026-12-26

## Contexto
Precisamos entender o que aconteceu em cada execução sem abrir o terminal,
tanto localmente quanto no CI.

## Decisão
Começar com o reporter HTML nativo do Playwright, que já inclui traces,
screenshots e vídeos de falhas. Avaliar o Allure (`allure-playwright`),
publicado no GitHub Pages, quando a esteira estiver estável.

## Alternativas consideradas
- Allure desde o início: mais configuração antes de existir histórico; o
  principal valor do Allure (tendências entre execuções) só aparece com tempo.
- Só saída de terminal: sem traces e difícil de compartilhar.

## Consequências
- Observabilidade imediata com zero configuração extra.
- Sem histórico entre execuções até a adoção do Allure.
