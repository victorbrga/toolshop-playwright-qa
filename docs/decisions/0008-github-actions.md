# ADR 0008: GitHub Actions como CI/CD

- Status: Aceito
- Data: 2026-12-26

## Contexto
A suíte precisa rodar a cada push e pull request, de forma automática e sem
depender de nenhuma ferramenta de IA.

## Decisão
Usar GitHub Actions, com jobs de lint e typecheck, testes contra o Toolshop
em Docker e upload de relatórios e traces mesmo em caso de falha.
As versões das actions são fixadas.

A esteira roda somente a Entrega 1 do [plano de testes](../test-plan.md), que cobre os
fluxos mais críticos. Os testes da Entrega 2 têm a tag `@extended` e ficam fora dela.

## Alternativas consideradas
- GitLab CI, Jenkins, CircleCI: exigiriam outra plataforma ou servidor,
  enquanto o código já está no GitHub.
- Rodar a suíte completa em cada pull request: a execução ficaria mais longa para
  cobrir cenários de menor risco.
- Marcar com tag os testes críticos, em vez dos demais: um teste crítico sem a tag
  ficaria fora da esteira sem ninguém perceber.

## Consequências
- Pipeline versionado junto com o código e visível para quem visita o repositório.
- Uma regressão em um cenário da Entrega 2 só aparece quando a suíte completa roda localmente.
- Gratuito para repositórios públicos, dentro dos limites do GitHub.
- A esteira passa ou falha só por código determinístico; jobs com IA, se
  existirem, são opcionais e não bloqueiam o merge.
