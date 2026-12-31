# Toolshop QA: testes de API e UI com Playwright e TypeScript

[![Esteira](https://github.com/victorbrga/toolshop-playwright-qa/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/victorbrga/toolshop-playwright-qa/actions/workflows/ci.yml)
[![Relatório](https://img.shields.io/badge/relat%C3%B3rio-Allure-blue)](https://victorbrga.github.io/toolshop-playwright-qa/)

**A tela disse que deu certo. Deu mesmo?** Este projeto testa o [Toolshop](https://github.com/testsmith-io/practice-software-testing),
uma loja virtual de treino, e confere se cada compra, login e cadastro aconteceu de verdade, e não só na mensagem da tela.

| 73 cenários | 30 defeitos encontrados | Menos de 1 minuto | Sem IA na esteira |
|:---:|:---:|:---:|:---:|
| priorizados por risco | 4 críticos e 10 altos | para rodar a suíte principal na esteira | só código decide se passou |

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

## Prova de que os testes detectam falhas

Um teste que passa só tem valor se falhar quando a regra quebra. Por isso, regras foram quebradas de propósito
(mutação manual), e o teste precisava ficar vermelho:

| Regra quebrada | Resultado |
|---|---|
| A tela mostra o erro, mas troca a senha mesmo assim | PRF-01 falha ao conseguir entrar com a senha nova |
| A API confirma a mensagem de contato, mas não grava | CTT-01 falha ao procurar a mensagem pela API |
| O logout não encerra o token | LOG-09 falha ao usar o token antigo |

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

## Estratégia

- **Risco primeiro.** Compra, login e contato são os fluxos críticos, com caminho feliz, erros, limites e segurança.
- **Cada regra na camada mais barata.** Regras e permissões são testadas pela API; a tela entra quando o risco está nela.
- **Testes independentes.** Cada um cria os dados que altera e pode rodar em qualquer ordem.
- **Resultado comprovado.** A mensagem de sucesso não basta: o teste confere se o dado foi gravado.
- **Sem espera fixa.** Os testes esperam o elemento ou a resposta, e usam locators por papel e texto visível.

O [plano de testes](docs/test-plan.md) traz os cenários, a técnica usada em cada um e o que ficou de fora, com o motivo.

## Esteira

Cada pull request passa por lint, verificação de tipos e pela suíte principal, com a loja em Docker. Um teste que só passa na
repetição reprova a execução. Na `main`, o [relatório Allure](https://victorbrga.github.io/toolshop-playwright-qa/) é
publicado com o histórico.

## Uso de IA

Os Test Agents do Playwright foram usados em um fluxo, a página de perfil, com revisão de cada resultado. A
[análise](docs/ai-agents.md) mostra o que a IA acertou, o que precisou de correção e quando vale usar.

## Estrutura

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

O código está em inglês; os nomes dos testes e a documentação, em português.
As escolhas de arquitetura estão nos [registros de decisão](docs/decisions/README.md), com contexto e alternativas.

## Limitações

- Só o Chromium é testado: o risco está nas regras de negócio, e não na renderização.
- Os testes rodam um por vez, porque criar um produto limpa o cache da loja e pode derrubar a sessão de outro teste.
- Performance e carga estão fora do escopo.
