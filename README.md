# Toolshop QA: testes de API e UI com Playwright e TypeScript

![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)
![Allure](https://img.shields.io/badge/Allure-E8590C?style=for-the-badge)
![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)
![Claude Code](https://img.shields.io/badge/Claude%20Code-D97757?style=for-the-badge&logo=claude&logoColor=white)
![Playwright MCP](https://img.shields.io/badge/Playwright%20MCP-444444?style=for-the-badge&logo=modelcontextprotocol&logoColor=white)

**A tela disse que deu certo. Deu mesmo?** Este projeto testa o [Toolshop](https://github.com/testsmith-io/practice-software-testing),
uma loja virtual de treino, e confere se cada compra, login e cadastro aconteceu de verdade, e não só na mensagem da tela.

| 73 cenários | 30 defeitos encontrados | Menos de 1 minuto | Sem IA na esteira |
|:---:|:---:|:---:|:---:|
| priorizados por risco | 4 críticos e 10 altos | por rodada na esteira; na mão, cerca de 2 horas ([estimativa](docs/test-plan.md#custo-de-repetir-a-suíte-na-mão)) | só código decide se passou |

[![Esteira](https://img.shields.io/github/actions/workflow/status/victorbrga/toolshop-playwright-qa/ci.yml?branch=main&style=for-the-badge&label=esteira)](https://github.com/victorbrga/toolshop-playwright-qa/actions/workflows/ci.yml)
[![Ver o relatório dos testes](https://img.shields.io/badge/ver%20o%20relat%C3%B3rio%20dos%20testes-Allure-blue?style=for-the-badge)](https://victorbrga.github.io/toolshop-playwright-qa/)

## Defeitos encontrados

| Defeito | Severidade | Teste |
|---|:---:|:---:|
| Qualquer pessoa altera o preço de um produto, **sem login** (BUG-18) | Crítica | ADM-06 |
| A loja vende produto **sem estoque** e gera a fatura (BUG-01) | Crítica | CMP-03 |
| O mesmo carrinho pode ser **comprado mais de uma vez** (BUG-13) | Crítica | CMP-21 |
| Um cliente altera o status do pedido **de outro cliente** (BUG-27) | Crítica | ADM-07 |
| A consulta da fatura devolve o **número completo do cartão e o CVV** (BUG-22) | Alta | CMP-27 |
| A tela confirma que salvou o perfil, mas **apaga o número do endereço** (BUG-30) | Alta | PRF-02 |

Veja a [lista completa](docs/exploratory/README.md#defeitos-encontrados). A versão testada não é a que o Toolshop oferece com
defeitos propositais.

Os testes desses defeitos descrevem o comportamento correto, então **falham até a correção**. Eles rodam em uma execução
separada, para que um vermelho na suíte principal indique sempre um problema novo.

## Como rodar

Você precisa do [Node.js 26](https://nodejs.org/) e do [Docker](https://docs.docker.com/get-docker/) aberto.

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

<details>
<summary><strong>Todos os comandos</strong></summary>

| Comando | O que faz |
|---|---|
| `npm test` | Suíte principal: todos os testes, menos os de defeitos conhecidos |
| `npm run test:ci` | O comando da esteira: a suíte principal, que também reprova testes instáveis |
| `npm run test:defects` | Testes dos defeitos conhecidos do Toolshop, que **falham de propósito** até a correção |
| `npm run test:ui` | Só os testes de interface |
| `npm run test:api` | Só os testes de API, sem navegador |
| `npm run report` | Abre o último relatório HTML |
| `npm run lint` e `npm run typecheck` | Verificações de código, sem rodar os testes |

</details>

<details>
<summary><strong>Problemas comuns</strong></summary>

| Sintoma | Solução |
|---|---|
| `port is already allocated` | Outro programa usa a porta 4200 ou 8091; feche-o e repita `npm run toolshop` |
| `O Toolshop não respondeu` | A loja está desligada; rode `npm run toolshop` |
| Navegador não abre no Linux (`missing dependencies`) | Rode `npx playwright install-deps chromium` |
| Testes que criam clientes demoram ou falham sem internet | O cadastro da loja consulta um serviço externo de senhas vazadas; conecte-se e repita |
| Muito lento em Mac com chip Apple | As imagens do Toolshop são só para Intel/AMD e rodam por emulação |

</details>

## Como o projeto funciona

| Parte | O que faz |
|---|---|
| **Testes de API** | Verificam regras de negócio, limites e permissões, onde o teste é mais rápido |
| **Testes de UI** | Percorrem compra, login, contato e perfil como um cliente, com casos no celular e só pelo teclado |
| **Page Objects e fixtures** | Evitam repetição e entregam a cada teste um cliente e dados novos |
| **Toolshop em Docker** | Dá o mesmo ambiente no computador e na esteira, sem depender do site público |
| **GitHub Actions** | A cada pull request, roda lint, verificação de tipos e a suíte; teste instável reprova |
| **Allure** | Publica o resultado com o histórico entre execuções |

**Os testes também são testados.** Regras da loja são quebradas de propósito, e o teste precisa ficar vermelho. Exemplo: em uma
simulação, a tela recusa a troca de senha, mas a senha muda mesmo assim. O PRF-01 percebe, porque tenta entrar com ela.

## Uso de IA

A IA participou do projeto inteiro, como apoio. A decisão sobre o que passa ou falha é sempre do código dos testes.

| Ferramenta | Onde foi usada |
|---|---|
| **Claude Code** | Escrita e revisão dos testes, investigação de falhas e documentação |
| **Playwright MCP** | Exploração da loja em um navegador real, para achar riscos, defeitos e locators |
| **Playwright Test Agents** | Plano e testes da página de perfil, com a [análise do que acertaram e erraram](docs/ai-agents.md) |

## Estrutura e documentação

```text
tests/
  ui/        testes de interface
  api/       testes de API
pages/       Page Objects: ações e estados das telas, sem asserções
fixtures/    o que cada teste recebe pronto (tela aberta, cliente novo, token)
utils/       funções de apoio (criação de dados pela API, variáveis de ambiente)
docker/      configuração do servidor web usado pelo Toolshop
docs/        plano de testes, exploração, uso de IA e decisões
```

- [Plano de testes](docs/test-plan.md): cenários, prioridades e o que ficou de fora, com o motivo
- [Defeitos e sessões exploratórias](docs/exploratory/README.md)
- [Decisões de arquitetura](docs/decisions/README.md): contexto e alternativas de cada escolha

## Direitos autorais

© 2026 victorbrga. Todos os direitos reservados. O código está público para leitura e avaliação; cópia, alteração e uso comercial
não são permitidos sem autorização. Ferramentas e arquivos de terceiros seguem as próprias licenças.
