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

## Alternativas consideradas
- GitLab CI, Jenkins, CircleCI: exigiriam outra plataforma ou servidor,
  enquanto o código já está no GitHub.

## Consequências
- Pipeline versionado junto com o código e visível para quem visita o repositório.
- Gratuito para repositórios públicos, dentro dos limites do GitHub.
- A esteira passa ou falha só por código determinístico; jobs com IA, se
  existirem, são opcionais e não bloqueiam o merge.
