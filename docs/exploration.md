# Exploração do Toolshop

Registro da exploração feita antes de automatizar. Ele mostra o que foi observado na aplicação, os riscos
encontrados e de onde vieram os cenários do [plano de testes](test-plan.md). A exploração aprofundada (limites,
segurança, concorrência e acessibilidade) está nas [sessões exploratórias](exploratory/README.md).

| | |
|---|---|
| **Data** | 2026-12-26 |
| **Ambiente** | Site público ([practicesoftwaretesting.com](https://practicesoftwaretesting.com)), versão "Toolshop v5.0" |
| **Ferramenta** | Playwright MCP, que leu a árvore de acessibilidade das páginas (ver [ADR 0009](decisions/0009-playwright-mcp.md)) |
| **Usuários** | Contas de demonstração do seed oficial (customer e admin) |

> A automação roda contra o Toolshop local em Docker ([ADR 0004](decisions/0004-toolshop-in-docker.md)).
> Os pontos marcados como **a confirmar** precisam ser validados no ambiente local.

---

## 1. Áreas exploradas

| Área | O que foi feito | Observação principal |
|---|---|---|
| Busca | Busca por "pliers" | Título "Searched for: pliers" e contador "4 products found" |
| Produto | Detalhe do produto e "Add to cart" | Toast `alert` "Product added to shopping cart." e contador no ícone do carrinho |
| Checkout | Compra completa como customer, pagando com "Cash on Delivery" | 4 passos (Cart → Sign in → Billing Address → Payment); fatura `INV-…` gerada |
| Login | Login válido, inválido e admin | Erro genérico "Invalid email or password"; admin vai para `/admin/dashboard` |
| Contato | Envio do formulário vazio | Validação com `role="alert"` ("Subject is required", "Message is required") |
| Cadastro | Leitura do formulário, sem enviar | 12 campos, endereço preenchido pelo CEP, 4 regras de senha |
| Admin | Dashboard e menu | 9 áreas; o pedido feito como customer aparece com status `AWAITING_FULFILLMENT` |

## 2. Fluxos priorizados por risco

Critério: **risco = probabilidade de falha × impacto no negócio**.

| # | Fluxo | Probabilidade | Impacto | Decisão |
|---|---|---|---|---|
| 1 | Compra completa | Alta: 6 integrações (carrinho, login, CEP, pagamento, fatura) | Muito alto: é a receita da loja | **UI crítica** |
| 2 | Login (sucesso e falha) | Média | Alto: porta de entrada do checkout e da área do cliente | **UI crítica** |
| 3 | Contato | Baixa | Médio: canal de suporte | **UI crítica** (cobre validação de formulário) |
| 4 | Cadastro | Média: regras de senha e CEP | Alto: aquisição de clientes | Regras via **API**; UI fora do escopo inicial |
| 5 | Busca e filtros | Média | Alto: descoberta de produtos | Busca coberta dentro da compra; filtros via **API** |
| – | Admin | Baixa | Alto: permissões e dados | Permissões via **API** |

## 3. Locators

### Estáveis (por papel e nome acessível)
| Elemento | Locator |
|---|---|
| Campo de busca | `getByRole('textbox', { name: 'Search' })` |
| Card de produto | `getByRole('heading', { name: 'Combination Pliers', level: 5 })` |
| Adicionar ao carrinho | `getByRole('button', { name: 'Add to cart' })` |
| Campos de login | `getByRole('textbox', { name: 'Email address *' })`, `getByRole('textbox', { name: 'Password *' })` |
| Campos de endereço | `getByRole('textbox', { name: 'Street' })`, `getByRole('combobox', { name: 'Country' })` |
| Método de pagamento | `getByRole('combobox', { name: 'Payment Method' })` |
| Mensagens do contato | `getByRole('alert')` |

### Instáveis ou ambíguos
| Elemento | Problema | Alternativa |
|---|---|---|
| Lixeira do item no carrinho | Sem nome acessível | `getByTestId` |
| "Mostrar senha" | Botão sem nome acessível | `getByTestId` |
| "Sign out" (admin) | Texto sem papel de botão ou link | `getByText('Sign out')` |
| "Check payment" e "Confirm" | Mesmo `data-test="finish"` | `getByRole('button', { name: ... })` |
| Links "Edit" na tabela de pedidos | Vários com o mesmo nome | Filtrar pela linha: `getByRole('row').filter({ hasText })` |
| IDs de produto e número da fatura | Gerados a cada execução (`01MAREZ…`, `INV-…`) | Asserção por padrão (`/INV-\d+/`) |

O Toolshop também tem atributos `data-test` em quase todos os elementos. Eles são o plano B, conforme a prioridade de locators do projeto.

## 4. Riscos para a automação

| Risco | Impacto no teste | Mitigação |
|---|---|---|
| A consulta de CEP sobrescreve rua, cidade e estado depois que o usuário digita | Race condition: valores digitados são apagados | Preencher país, CEP e número e esperar o preenchimento automático |
| O painel "Testing Guide" abriu sozinho uma vez, sobre a página | Pode interceptar cliques de forma intermitente | Verificar se existe na versão local (**a confirmar**) |
| Tentativas de login inválidas podem bloquear a conta | Um teste negativo quebraria outros testes que usam o mesmo usuário | Usar um usuário dedicado aos testes negativos (**a confirmar** se há bloqueio) |
| A SPA (Angular) carrega em etapas | Interagir antes da página pronta | Asserções web-first; nada de espera fixa |

## 5. Achados

Os defeitos confirmados nas sessões exploratórias estão consolidados, com severidade, em
[exploratory/README.md](exploratory/README.md#defeitos-encontrados) (BUG-01 a BUG-11). Observações desta
primeira passada que não viraram defeito:

| # | Observação | Situação |
|---|---|---|
| 1 | `TypeError: Cannot read properties of null (reading 'cart_items')` no console ao abrir o checkout | Erro de front-end sem impacto visível; acompanhar |
| 2 | O combobox "Subject" do contato exibe "Customer service", mas a validação diz que o campo é obrigatório | **A confirmar** no ambiente local |
| 3 | A consulta de CEP retorna um endereço que não corresponde ao CEP informado (1011AB → "Groningen") | Dados fictícios do ambiente de demonstração |
| 4 | Os dados do site público são recriados periodicamente: IDs de produto e números de fatura mudam | Reforça: nunca fixar IDs nos testes |

## 6. API usada pela UI

Requisições observadas durante a compra. Elas são a base dos testes de API e híbridos.

| Ação | Requisição | Status |
|---|---|---|
| Login | `POST /users/login` | 200 |
| Usuário logado | `GET /users/me` | 200 (401 sem login) |
| Listar e buscar produtos | `QUERY /products`, `QUERY /products/search` | 200 |
| Detalhe do produto | `GET /products/{id}` | 200 |
| Criar carrinho e adicionar item | `POST /carts`, `POST /carts/{id}` | 201, 200 |
| Consulta de CEP | `GET /postcode-lookup?country=&postcode=&house_number=` | 200 |
| Checar pagamento | `POST /payment/check` | 200 |
| Gerar fatura | `POST /invoices` | 201 |
| Limpar carrinho | `DELETE /carts/{id}` | 204 |

`/products` usa o método HTTP `QUERY`, que é pouco comum (**a confirmar** no Swagger local).

**Outros endpoints observados nas sessões exploratórias:**
| Endpoint | Comportamento |
|---|---|
| `GET /users` (admin) | 401 sem token, 403 com token de cliente |
| `GET /invoices`, `GET /messages` | 200, restritos aos registros do próprio usuário |
| `POST /payment/check` | 422 com erro por campo para cartão inválido |
| `POST /carts/{id}` | 422 para quantidade < 1, decimal ou > 99, e para produto inexistente |
| `GET /products/{id}` inexistente | 404 "Requested item not found" |

**Regra prática:** sem o header `Accept: application/json`, um erro de validação vira redirect (HTML) em vez
de 422. Os testes de API sempre enviam esse header.

## 7. Pontos a confirmar no ambiente local

- [ ] O painel "Testing Guide" existe na versão em Docker?
- [ ] Há bloqueio de conta após várias tentativas de login inválidas?
- [ ] Métodos e contratos da API no Swagger (`/products` com `QUERY`, limites de tamanho de campos).
- [x] ~~Para onde o customer é redirecionado após o login?~~ `/account`, heading "My account".
- [x] ~~Qual mensagem confirma o envio do formulário de contato?~~ "Thanks for your message! We will contact you shortly."
- [ ] Quais defeitos (BUG-01 a BUG-11) existem na versão local sem bugs propositais?
- [ ] O token continua válido no servidor depois do logout?
- [ ] O checkout com carrinho vazio é bloqueado?
