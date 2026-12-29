# toolshop-playwright-qa

Automação de testes de UI e API do [Toolshop](https://github.com/testsmith-io/practice-software-testing)
(Practice Software Testing) com Playwright e TypeScript, rodando contra a aplicação
em Docker.

> **Status:** em construção. Login e os cenários essenciais de contato estão prontos;
> a compra é o próximo fluxo (veja o [roadmap](#roadmap)).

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
docker compose up -d
docker compose ps -a composer   # repita até aparecer "Exited (0)"
docker exec -it pst-laravel-api-1 php artisan migrate:fresh --seed
```

O container `composer` instala as dependências da API e pode levar vários minutos na primeira vez. Antes de ele
terminar, o último comando falha com um erro de `vendor/autoload.php`.

| Serviço | URL |
|---|---|
| UI | http://localhost:4200 |
| API | http://localhost:8091 |
| Swagger | http://localhost:8091/api/documentation |

**Problemas comuns**

| Sintoma | Solução |
|---|---|
| A API responde 500 sem mensagem | `docker exec -u root pst-laravel-api-1 chmod -R a+rwX storage` |
| No Windows, a API fica lenta a cada minuto e os testes estouram o tempo | Desligar a releitura de arquivos do PHP, com os comandos abaixo |

```bash
docker exec -u root pst-laravel-api-1 sh -c "echo opcache.validate_timestamps=0 > /usr/local/etc/php/conf.d/zz-local-tests.ini"
docker kill -s USR2 pst-laravel-api-1   # recarrega o PHP, sem desligar o container
```

## Como rodar os testes

```bash
npm ci
cp .env.example .env
npx playwright install chromium
npm test
```

| Comando | O que faz |
|---|---|
| `npm test` | Suíte principal: todos os testes, menos os de defeitos conhecidos |
| `npm run test:ci` | Só os cenários mais críticos (Entrega 1 do [plano](docs/test-plan.md)) |
| `npm run test:defects` | Testes dos defeitos conhecidos do Toolshop, que **falham de propósito** até a correção |
| `npm run test:ui` | Só os testes de interface |
| `npm run test:api` | Só os testes de API, sem navegador |
| `npm run report` | Abre o último relatório HTML |
| `npm run lint` e `npm run typecheck` | Verificações de código, sem rodar os testes |

## Estrutura

```text
tests/
  ui/        testes de interface (fluxos críticos)
  api/       testes de API (contrato, status e erros)
pages/       Page Objects: ações e estados das telas, sem asserções
fixtures/    o que o Playwright entrega pronto ao teste (tela aberta, cliente novo, token)
utils/       funções de apoio (criação de cliente pela API, variáveis de ambiente)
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
- [x] Etapa 1: exploração do Toolshop e escolha dos fluxos críticos
- [x] Etapa 2: configuração do Playwright, lint e typecheck
- [ ] Etapa 3: primeiros testes de UI
- [ ] Etapa 4: Page Objects, fixtures e factories de dados
- [ ] Etapa 5: testes de API e testes híbridos
- [ ] Etapa 6: esteira no GitHub Actions com o Toolshop em Docker
- [ ] Etapa 7: observabilidade (relatório publicado)
- [ ] Etapa 8: IA aplicada a QA, com revisão crítica
- [ ] Etapa 9: revisão final
