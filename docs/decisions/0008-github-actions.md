# ADR 0008: GitHub Actions como CI/CD

[English version](../en/decisions/0008-github-actions.md)

- Status: Aceito
- Data: 2026-12-26 (atualizado em 2026-12-30: testes que rodam na esteira)

## Contexto
A suíte precisa rodar a cada push e pull request, de forma automática e sem
depender de nenhuma ferramenta de IA.

## Decisão
Usar GitHub Actions, com jobs de lint e typecheck, testes contra o Toolshop
em Docker e upload de relatórios e traces mesmo em caso de falha.
As versões das actions são fixadas.

A esteira roda toda a suíte principal do [plano de testes](../test-plan.md). Os testes que
demonstram defeitos conhecidos falham de propósito, então ficam em um workflow separado,
iniciado manualmente.

## Alternativas consideradas
- GitLab CI, Jenkins, CircleCI: exigiriam outra plataforma ou servidor,
  enquanto o código já está no GitHub.
- Rodar só os cenários mais críticos: economizaria pouco, porque a suíte principal leva
  poucos minutos, e uma regressão nos demais só apareceria em uma execução local.
- Defeitos conhecidos no mesmo workflow: cada commit teria falhas esperadas, e uma
  regressão nova passaria despercebida entre elas.

## Consequências
- Pipeline versionado junto com o código e visível para quem visita o repositório.
- Um vermelho na esteira indica sempre um problema novo.
- Gratuito para repositórios públicos, dentro dos limites do GitHub.
- A esteira passa ou falha só por código determinístico; jobs com IA, se
  existirem, são opcionais e não bloqueiam o merge.
