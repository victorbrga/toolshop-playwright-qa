# toolshop-playwright-qa

Automação de testes de UI e API do [Toolshop](https://github.com/testsmith-io/practice-software-testing)
(Practice Software Testing) com Playwright e TypeScript, rodando contra a aplicação
em Docker e validada no GitHub Actions.

> **Status:** em construção. A fundação do repositório está pronta; os testes
> chegam nas próximas etapas (veja o [roadmap](#roadmap)).

## Objetivo

Construir uma suíte de testes pequena, legível e confiável, seguindo boas práticas
de QA:

- **Pirâmide de testes:** muitos testes de API, poucos testes de UI cobrindo os
  fluxos críticos e testes híbridos (API prepara o estado, UI valida).
- **Testes independentes:** cada teste cria os próprios dados e roda em qualquer ordem.
- **Estabilidade:** locators por papel e texto visível, asserções web-first e
  nenhum sleep fixo.
- **Esteira determinística:** o pipeline passa ou falha só por código. Ferramentas
  de IA apoiam o desenvolvimento, mas nunca estão no caminho crítico.

## Pré-requisitos

- [Node.js 26](https://nodejs.org/) (versão fixada em [`.nvmrc`](.nvmrc))
- [Docker](https://docs.docker.com/get-docker/) com Docker Compose

## Como subir o Toolshop

Os testes rodam contra o Toolshop local, não contra o site público
(o motivo está no [ADR 0004](docs/decisions/0004-toolshop-in-docker.md)).
Comandos do [README oficial](https://github.com/testsmith-io/practice-software-testing):

```bash
git clone https://github.com/testsmith-io/practice-software-testing.git
cd practice-software-testing
docker compose up -d   # a primeira execução pode levar alguns minutos
docker exec -it pst-laravel-api-1 php artisan migrate:fresh --seed
```

| Serviço | URL |
|---|---|
| UI | http://localhost:4200 |
| API | http://localhost:8091 |
| Swagger | http://localhost:8091/api/documentation |

## Como rodar os testes

```bash
npm ci
cp .env.example .env
npx playwright install
```

Os scripts de teste (`npm test`, `npm run test:ui`, `npm run test:api`) entram na Etapa 2.

## Estrutura

```text
tests/
  ui/        testes de interface (fluxos críticos)
  api/       testes de API (contrato, status e erros)
pages/       Page Objects: ações e estados das telas, sem asserções
fixtures/    fixtures customizadas do Playwright (usuário, página autenticada)
docs/
  test-plan.md    o que é testado, em qual camada e por quê
  exploration.md  exploração da aplicação: riscos, locators e mapa da API
  exploratory/    sessões exploratórias (charters) e defeitos encontrados
  decisions/      ADRs com as decisões de arquitetura
```

## Plano de testes

Os cenários foram priorizados por risco e distribuídos pela pirâmide. Cada fluxo crítico (compra, login e
contato) tem happy path, cenários negativos, valores limite, segurança e concorrência, com técnica de teste e
oráculo explícitos. Regras de negócio e autorização são testadas pela API.
Veja o [plano de testes](docs/test-plan.md) e os [defeitos encontrados na exploração](docs/exploratory/README.md).

## Decisões de arquitetura

Cada escolha importante tem um ADR curto com contexto, alternativas e consequências.
Veja o [índice de decisões](docs/decisions/README.md).

## Roadmap

- [x] Etapa 0: fundação do repositório
- [ ] Etapa 1: exploração do Toolshop e escolha dos fluxos críticos
- [ ] Etapa 2: configuração do Playwright, lint e typecheck
- [ ] Etapa 3: primeiros testes de UI
- [ ] Etapa 4: Page Objects, fixtures e factories de dados
- [ ] Etapa 5: testes de API e testes híbridos
- [ ] Etapa 6: esteira no GitHub Actions com o Toolshop em Docker
- [ ] Etapa 7: observabilidade (relatório publicado)
- [ ] Etapa 8: IA aplicada a QA, com revisão crítica
- [ ] Etapa 9: revisão final
