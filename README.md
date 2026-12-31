# toolshop-playwright-qa

Automação de testes de UI e API do [Toolshop](https://github.com/testsmith-io/practice-software-testing)
(Practice Software Testing) com Playwright e TypeScript, rodando contra a aplicação
em Docker.

> **Status:** os 73 cenários do [plano de testes](docs/test-plan.md) estão automatizados.
> O próximo passo é a esteira no GitHub Actions (veja o [roadmap](#roadmap)).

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

## Como rodar

Com o Docker aberto, na pasta do projeto:

```bash
npm run setup      # instala as dependências e o navegador e cria o .env
npm run toolshop   # liga a loja, espera ela responder e cria os dados
npm test           # roda a suíte principal
```

Na primeira vez, o segundo comando baixa cerca de 420 MB. Cada execução dele recria os dados da loja, e
`npm run toolshop:stop` desliga tudo e apaga esses dados.

Os testes rodam contra o Toolshop local, na versão 2.5, e não contra o site público
(o motivo está no [ADR 0004](docs/decisions/0004-toolshop-in-docker.md)).

| Serviço | URL |
|---|---|
| UI | http://localhost:4200 |
| API | http://localhost:8091 |
| Swagger | http://localhost:8091/api/documentation |

**Problemas comuns**

| Sintoma | Solução |
|---|---|
| `port is already allocated` | Outro programa usa a porta 4200 ou 8091; feche-o e repita `npm run toolshop` |
| `O Toolshop não respondeu` | A loja está desligada; rode `npm run toolshop` |
| Navegador não abre no Linux (`missing dependencies`) | Rode `npx playwright install-deps chromium` |
| Testes que criam clientes demoram ou falham sem internet | O cadastro da loja consulta um serviço externo de senhas vazadas; conecte-se e repita |
| Muito lento em Mac com chip Apple | As imagens do Toolshop são só para Intel/AMD e rodam por emulação |

**Comandos**

| Comando | O que faz |
|---|---|
| `npm test` | Suíte principal: todos os testes, menos os de defeitos conhecidos |
| `npm run test:ci` | O comando da esteira: a suíte principal, que também reprova testes instáveis |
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
docker/      configuração do servidor web usado pelo Toolshop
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
- [x] Etapa 3: primeiros testes de UI
- [x] Etapa 4: Page Objects, fixtures e factories de dados
- [x] Etapa 5: testes de API e testes híbridos
- [ ] Etapa 6: esteira no GitHub Actions com o Toolshop em Docker
- [ ] Etapa 7: observabilidade (relatório publicado)
- [ ] Etapa 8: IA aplicada a QA, com revisão crítica
- [ ] Etapa 9: revisão final
