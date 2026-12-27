# ADR 0007: Relatório HTML nativo e Allure para histórico

- Status: Proposto (o Allure entra na Etapa 7)
- Data: 2026-12-26

## Contexto
Precisamos entender o que aconteceu em cada execução sem abrir o terminal e
acompanhar a saúde da suíte ao longo do tempo: taxa de sucesso, duração e
testes instáveis.

## Decisão
Usar o reporter HTML nativo do Playwright para investigar falhas, com traces,
screenshots e vídeos. Adotar o Allure (`allure-playwright`), publicado no GitHub
Pages, para o histórico entre execuções, quando a esteira estiver estável.

## Alternativas consideradas
- Allure desde o início: mais configuração antes de existir histórico, que é o
  seu principal valor.
- Só o relatório HTML: ótimo para uma execução, mas não mostra tendências.
- Só saída de terminal: sem traces e difícil de compartilhar.

## Consequências
- Investigação de falhas disponível desde o primeiro teste.
- Dois relatórios com papéis distintos: HTML para depurar, Allure para acompanhar.
- O histórico precisa ser preservado entre as execuções da esteira.
