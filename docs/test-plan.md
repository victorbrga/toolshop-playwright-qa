# Plano de testes

Este plano define **o que** é testado no Toolshop, **em qual camada**, **com qual técnica** e **qual prova**
(oráculo) mostra que o comportamento está correto. Os cenários vieram da [exploração inicial](exploration.md)
e das [sessões exploratórias](exploratory/README.md), e foram priorizados por risco.

## 1. Objetivo

Garantir, a cada mudança, que a loja continua **vendendo corretamente** (sem vender o que não tem e sem pedidos
pela metade), que o **acesso** às contas e aos dados é seguro e que o **suporte** recebe as mensagens.

## 2. Escopo

**Fluxos críticos:** compra completa, login e sessão, contato.
**Apoio via API:** autorização da área admin e regras de cadastro.

As exclusões estão na seção 9, sempre com o motivo.

## 3. Estratégia

### 3.1 Pirâmide e camadas
| Camada | O que cobre | Por quê |
|---|---|---|
| **API** (base) | Regras de negócio, limites, autorização, contratos e erros | Rápida, estável e precisa; permite testar o que a UI esconde |
| **UI** (topo) | Caminho do usuário, feedback na tela, acessibilidade e mobile | Só o que precisa da tela |
| **Híbrido** | A API prepara o estado e a UI valida, ou a UI age e a API confirma | Velocidade da API com a visão do usuário |

**Regra de camadas:** toda regra protegida na UI também é testada na API. A exploração mostrou que a regra de
estoque existe **só** na tela (BUG-01).

### 3.2 Ambientes
| Ambiente | Uso | Restrição |
|---|---|---|
| Toolshop local (Docker) | Toda a suíte automatizada e os testes de segurança | Banco recriado a cada execução |
| Site público | Só exploração manual | Nada que grave conteúdo malicioso ou acesse dados de outras pessoas |

### 3.3 Priorização
**Risco = probabilidade × impacto.**
- **P1:** perda de dinheiro, venda indevida, acesso indevido ou dados corrompidos.
- **P2:** feedback ruim, acessibilidade ou impacto limitado.

### 3.4 Técnicas de design
| Técnica | Onde é aplicada |
|---|---|
| Partição de equivalência (EP) | Credenciais, papéis de usuário, formatos de entrada |
| Análise de valor limite (BVA) | Quantidade 0/1/99/100, busca 2/3/40/41 caracteres, mensagem 49/50, senha 7/8 |
| Tabela de decisão | Adicionar ao carrinho: estoque × quantidade × total acumulado (seção 4.2) |
| Transição de estado | Carrinho → pedido → carrinho vazio; deslogado ↔ logado; status do pedido |
| Erro e recuperação | Falha no pagamento, sessão expirada no checkout, duplo clique |

### 3.5 Oráculos
Cada cenário P1 tem um oráculo explícito: a prova de que o **resultado de negócio** aconteceu, não só de que a
tela mudou. Exemplo: "Thanks for your order!" sozinho é fraco; número da fatura + carrinho vazio + a fatura
existindo na API com os itens e o total certos é forte.

### 3.6 Prova contra bug proposital
Antes de fechar uma etapa, cada teste P1 é executado contra uma **mutação manual** (por exemplo, a resposta da
API alterada com `page.route`, ou a regra quebrada no ambiente local). O teste precisa falhar, e o resultado é
documentado.

### 3.7 Defeitos conhecidos
Cenários marcados com `BUG-xx` expõem defeitos encontrados na exploração
([lista](exploratory/README.md#defeitos-encontrados)). O **resultado esperado é o comportamento correto**, então
esses testes falham enquanto o defeito existir. Antes de automatizar, confirmar no ambiente local quais
defeitos existem de fato (o site público pode conter bugs propositais).

---

## 4. Fluxo crítico 1: compra completa

**Risco:** é a receita da loja. Uma falha aqui vende o que não existe, cobra errado ou perde pedidos.

### 4.1 Cenários
| ID | Cenário | Tipo | Técnica | Camada | Prior. | Oráculo |
|---|---|---|---|---|---|---|
| CMP-01 | Cliente logado busca, adiciona ao carrinho e conclui a compra | Happy path | Transição de estado | UI + API | P1 | Fatura `INV-\d+` na tela, carrinho vazio no menu **e** `GET /invoices` com o item, a quantidade e o total certos |
| CMP-02 | Produto sem estoque não pode ser adicionado pela tela | Negativo | EP | UI | P1 | "Out of stock" visível **e** "Add to cart" desabilitado |
| CMP-03 | Produto sem estoque é recusado pela API do carrinho `BUG-01` | Negativo | EP | API | P1 | Status 422 **e** o item não aparece em `GET /carts/{id}` |
| CMP-04 | Checkout com carrinho vazio não permite prosseguir *(a confirmar)* | Negativo | Transição de estado | UI | P2 | Sem botão para avançar **e** nenhuma chamada a `/invoices` |
| CMP-05 | Cartão inválido bloqueia o pagamento | Negativo | EP | UI + API | P1 | Mensagens específicas por campo e "Check payment" desabilitado; API 422 com erro por campo |
| CMP-06 | Quantidade inválida (0, -1, 1.5, texto) é recusada | Negativo | EP | API | P1 | 422 com a mensagem da regra violada |
| CMP-07 | Quantidade 1 e 99 aceitas; 100 recusada | Limite | BVA | API | P1 | 200 / 200 / 422 "must not be greater than 99" |
| CMP-08 | Adições repetidas não ultrapassam 99 unidades `BUG-02` | Limite | BVA + tabela de decisão | API | P1 | Segunda adição recusada **ou** total limitado a 99 |
| CMP-09 | Busca com 2/3 e 40/41 caracteres dá feedback ao usuário `BUG-07` | Limite | BVA | UI | P2 | 3 e 40 enviam; 2 e 41 exibem aviso (hoje são ignorados em silêncio) |
| CMP-10 | Duplo clique em "Add to cart" não duplica carrinhos | Concorrência | Erro e recuperação | UI + API | P1 | Um único `POST /carts` **e** contador da tela = itens na API `BUG-03` |
| CMP-11 | Falha no pagamento não cria pedido e preserva o carrinho | Erro e recuperação | Integridade | UI (`page.route`) | P1 | Erro visível, nenhuma chamada a `/invoices`, carrinho intacto |
| CMP-12 | Sessão expirada no checkout pede novo login sem perder o carrinho *(local)* | Erro e recuperação | Transição de estado | UI | P2 | Tela de login, carrinho preservado, nenhum pedido criado |
| CMP-13 | Duplo clique em "Confirm" não gera duas faturas *(local)* | Concorrência | Idempotência | UI + API | P1 | Exatamente uma fatura nova em `GET /invoices` |
| CMP-14 | XSS refletido na busca é exibido como texto | Segurança | EP | UI | P2 | Texto literal na tela, nenhum elemento injetado, script não executado |
| CMP-15 | Cliente não acessa a fatura de outro cliente (IDOR) *(local)* | Segurança | Autorização | API | P1 | 403 ou 404, sem nenhum dado da outra fatura no corpo |
| CMP-16 | Total do carrinho na tela = soma de preço × quantidade da API | Consistência | Oráculo cruzado | Híbrido | P2 | Valores iguais, centavo a centavo |
| CMP-17 | Produto inexistente: página "não encontrado" e API 404 `BUG-04` `BUG-05` | Estado vazio | EP | UI + API | P2 | Mensagem visível; `/products/{id}` e `/related` retornam 404 |
| CMP-18 | Compra completa em viewport mobile | Responsividade | — | UI (mobile) | P2 | Mesmo oráculo do CMP-01 |

### 4.2 Tabela de decisão: adicionar ao carrinho
| Produto em estoque? | Quantidade entre 1 e 99? | Total no carrinho ≤ 99? | Resultado esperado | Cenário |
|---|---|---|---|---|
| Sim | Sim | Sim | Adiciona (200) | CMP-01, CMP-07 |
| Sim | Sim | Não | Recusa (422) | CMP-08 |
| Sim | Não | — | Recusa (422) | CMP-06, CMP-07 |
| Não | — | — | Recusa (422) | CMP-03 |

### 4.3 Transição de estado: carrinho e pedido
`sem carrinho` → `carrinho com itens` → `pagamento validado` → `pedido criado (AWAITING_FULFILLMENT)` → `carrinho removido`.
Transições proibidas: criar pedido com carrinho vazio (CMP-04) e criar pedido após falha no pagamento (CMP-11).

### 4.4 Riscos não cobertos neste fluxo
| Risco | Motivo |
|---|---|
| Métodos de pagamento além de "Cash on Delivery" e cartão na UI | Mesma tela e mesma regra; Bank Transfer, BNPL e Gift Card ficam para a API (P2) |
| Duas abas no mesmo carrinho | Coberto em parte pelo CMP-10 (mesma causa: carrinho no `sessionStorage`); avaliar depois |
| Cupons e frete | Não existem no Toolshop |

---

## 5. Fluxo crítico 2: login e sessão

**Risco:** é a porta de entrada. Uma falha bloqueia todos os clientes ou dá acesso indevido a contas.

| ID | Cenário | Tipo | Técnica | Camada | Prior. | Oráculo |
|---|---|---|---|---|---|---|
| LOG-01 | Login válido leva à área da conta | Happy path | EP (válido) | UI | P1 | URL `/account`, heading "My account" **e** nome do usuário no menu |
| LOG-02 | Senha inválida é recusada | Negativo | EP | UI + API | P1 | "Invalid email or password", nenhum token salvo; API 401 |
| LOG-03 | E-mail inexistente recebe a **mesma** mensagem da senha inválida | Negativo / segurança | EP | API | P1 | Mesmo status e mesma mensagem do LOG-02 (não revela quais e-mails existem) |
| LOG-04 | Campos vazios mostram erro e marcam os campos inválidos | Negativo | EP | UI | P2 | "Email is required", "Password is required" **e** `aria-invalid="true"` |
| LOG-05 | E-mail em formato inválido é recusado antes do envio | Negativo | EP | UI | P2 | "Email format is invalid" e nenhuma chamada a `/users/login` |
| LOG-06 | E-mail com espaços em volta é aceito | Limite | EP | UI | P2 | Login concluído (os espaços são removidos) |
| LOG-07 | E-mail e senha muito longos (ex.: 256+ caracteres) são tratados sem erro 500 *(a confirmar limite)* | Limite | BVA | API | P2 | 401 ou 422, nunca 500 |
| LOG-08 | Rotas protegidas: sem token e com token inválido retornam 401 | Segurança | EP | API | P1 | 401 "Unauthorized" |
| LOG-09 | Token antigo é rejeitado depois do logout *(local)* | Segurança | Transição de estado | API | P1 | 401 com o token usado antes do logout |
| LOG-10 | Tentativas inválidas repetidas bloqueiam a conta *(local, usuário dedicado)* | Segurança | Transição de estado | API | P2 | Comportamento documentado no Swagger (a confirmar) |
| LOG-11 | Injeção no campo de e-mail é tratada como texto *(local)* | Segurança | EP | API | P2 | 401 ou 422, nunca 500, sem login concedido |
| LOG-12 | Logout encerra a sessão e o "voltar" não mostra dados | Transição de estado | — | UI | P2 | Token removido e tela de login exibida |
| LOG-13 | Login só com teclado (Tab e Enter) | Acessibilidade | — | UI | P2 | Login concluído sem clique |
| LOG-14 | Login em viewport mobile | Responsividade | — | UI (mobile) | P2 | Mesmo oráculo do LOG-01 |

**Armadilha conhecida:** o nome do usuário demora a aparecer depois do login. Verificar o nome cedo demais
deixa o teste flaky; a asserção web-first espera.

**Riscos não cobertos:** login com Google (provedor externo, não controlável no ambiente de teste) e 2FA/TOTP
(existe no sistema; fica fora do escopo inicial, mas é registrado como risco).

---

## 6. Fluxo crítico 3: contato

**Risco:** é o canal de suporte. Uma falha perde reclamações e pedidos de garantia, e um campo de texto livre é
porta de entrada para conteúdo malicioso exibido a administradores.

| ID | Cenário | Tipo | Técnica | Camada | Prior. | Oráculo |
|---|---|---|---|---|---|---|
| CTT-01 | Cliente logado envia mensagem | Happy path | — | UI + API | P1 | Alerta "Thanks for your message!", formulário some **e** a mensagem aparece em `GET /messages` do cliente |
| CTT-02 | Visitante envia mensagem com nome e e-mail | Happy path | EP | UI | P2 | Alerta de sucesso e formulário some |
| CTT-03 | Formulário vazio mostra os campos obrigatórios | Negativo | EP | UI | P2 | Alertas "Subject is required" e "Message is required" |
| CTT-04 | E-mail inválido (visitante) é recusado | Negativo | EP | UI | P2 | Alerta "Email format is invalid" e nada enviado |
| CTT-05 | Anexo com extensão diferente de `.txt` é recusado | Negativo | EP | UI | P2 | Alerta "File should have a txt extension." |
| CTT-06 | Anexo `.txt` com conteúdo é recusado | Negativo | EP | UI | P2 | Alerta "File should be empty." |
| CTT-07 | Mensagem só com espaços mostra erro `BUG-06` | Negativo | EP | UI | P2 | Alerta de erro visível (hoje é rejeitada em silêncio) |
| CTT-08 | Mensagem com 49 caracteres é recusada; com 50, aceita | Limite | BVA | UI + API | P1 | Alerta de mínimo com 49; sucesso com 50 |
| CTT-09 | Mensagem muito longa é tratada *(a confirmar o máximo)* | Limite | BVA | API | P2 | 422 com mensagem clara acima do máximo, nunca 500 |
| CTT-10 | Unicode e emoji no nome são aceitos e preservados | Limite | EP | Híbrido | P2 | O nome salvo (visto pelo admin na API) é idêntico ao enviado |
| CTT-11 | Mensagem com HTML é exibida como texto na área admin (XSS armazenado) *(local)* | Segurança | EP | Híbrido | P1 | Texto literal na tela do admin, nenhum elemento injetado |
| CTT-12 | Duplo clique em "Send" envia uma única mensagem *(local)* | Concorrência | Idempotência | UI + API | P2 | Exatamente uma mensagem nova na API |

**Riscos não cobertos:** envio de e-mail de confirmação ao cliente (depende do servidor de e-mail; avaliar com
o MailCatcher do ambiente local).

---

## 7. Apoio via API: autorização e cadastro

| ID | Cenário | Tipo | Técnica | Prior. | Oráculo |
|---|---|---|---|---|---|
| ADM-01 | Rota de admin sem token | Segurança | EP (papéis) | P1 | 401 |
| ADM-02 | Rota de admin com token de cliente | Segurança | EP (papéis) | P1 | 403 |
| ADM-03 | Rota de admin com token de admin | Happy path | EP (papéis) | P1 | 200 com a lista esperada |
| ADM-04 | Listagens do cliente (faturas, mensagens) trazem só os dados dele | Segurança | Autorização | P1 | Todos os registros com o `user_id` do cliente |
| ADM-05 | Status do pedido só muda por transições válidas *(a confirmar no Swagger)* | Regra | Transição de estado | P2 | Transição inválida recusada (ex.: pular direto para entregue) |
| REG-01 | Senha fora das regras é recusada (7 vs 8 caracteres; sem maiúscula, número ou símbolo) | Limite / negativo | BVA + EP | P1 | 422 com a regra violada, uma regra por cenário |
| REG-02 | E-mail já cadastrado é recusado | Negativo | EP | P1 | 422 |
| REG-03 | Campos obrigatórios ausentes | Negativo | EP | P2 | 422 com erro por campo |
| HYB-01 | Produto criado via API (admin) aparece na busca da loja | Consistência | Híbrido | P1 | O produto aparece com o mesmo nome e preço da API |

## 8. Requisitos transversais

| Tema | Como é coberto |
|---|---|
| Acessibilidade | Navegação por teclado no login (LOG-13); campos inválidos com `aria-invalid`; locators por papel, que falham se o nome acessível sumir. Os botões sem nome (BUG-10) e os erros sem `role="alert"` (BUG-11) ficam registrados como defeitos |
| Responsividade | Um project mobile do Playwright roda CMP-18 e LOG-14 |
| Mensagens de erro | Verificar que erros da API não expõem stack trace, caminhos de arquivo ou dados de outros usuários (confirmado na exploração: mensagens curtas) |
| Estados vazios | Busca sem resultados ("There are no products found."), produto inexistente (CMP-17) |

## 9. Exclusões justificadas

| Fora do escopo | Motivo |
|---|---|
| Performance e carga | Outra ferramenta e outro objetivo; o projeto foca em funcionalidade |
| Firefox e WebKit | Entram depois que a suíte estiver estável no Chromium |
| Testes visuais | Avaliados na Etapa 8 (Applitools) |
| Login com Google e 2FA | Provedor externo e TOTP exigem infraestrutura própria; risco registrado |
| Cadastro pela UI | As regras são testadas pela API (REG-01 a REG-03), que é mais barata |
| Filtros, ordenação, favoritos, comparação, idioma e chat | Risco baixo para o negócio frente ao custo |
| Recuperação de senha | Depende de e-mail; avaliar com o MailCatcher local |

## 10. Especificação em Gherkin (cenários P1 de UI)

As mesmas frases aparecem nos testes como `test.step`, para o relatório mostrar o passo exato de uma falha.

```gherkin
Funcionalidade: Compra completa

  Cenário: CMP-01 Cliente logado conclui uma compra
    Dado que estou logado como cliente
    E busco por "pliers"
    Quando adiciono "Combination Pliers" ao carrinho
    E concluo o checkout com endereço válido e pagamento "Cash on Delivery"
    Então vejo a confirmação com um número de fatura
    E o carrinho fica vazio
    E a fatura existe na API com o item, a quantidade e o total corretos

  Cenário: CMP-10 Duplo clique em "Add to cart"
    Dado que estou na página de um produto em estoque
    Quando clico duas vezes rapidamente em "Add to cart"
    Então apenas um carrinho é criado
    E o contador da tela mostra a mesma quantidade que a API

  Cenário: CMP-11 Falha no pagamento
    Dado que estou no passo de pagamento com um item no carrinho
    E o serviço de pagamento está indisponível
    Quando tento pagar
    Então vejo uma mensagem de erro
    E nenhum pedido é criado
    E o carrinho continua com o item
```

```gherkin
Funcionalidade: Login

  Cenário: LOG-01 Login com credenciais válidas
    Dado que estou na página de login
    Quando entro com o e-mail e a senha de um cliente
    Então acesso a área "My account"
    E vejo meu nome no menu

  Cenário: LOG-02 Login com senha inválida
    Dado que estou na página de login
    Quando entro com o e-mail de um cliente e uma senha inválida
    Então vejo a mensagem "Invalid email or password"
    E continuo deslogado
```

```gherkin
Funcionalidade: Contato

  Cenário: CTT-01 Cliente envia mensagem
    Dado que estou logado como cliente
    E estou na página de contato
    Quando escolho um assunto, escrevo uma mensagem com 50 caracteres ou mais e envio
    Então vejo "Thanks for your message! We will contact you shortly."
    E a mensagem aparece na minha lista de mensagens

  Cenário: CTT-08 Limite mínimo da mensagem
    Dado que estou na página de contato
    Quando envio uma mensagem com 49 caracteres
    Então vejo "Message must be minimal 50 characters"
```

## 11. Dados de teste

- **Usuários do seed** (customer e admin) para leitura e compra; credenciais em variáveis de ambiente.
- **Dados únicos por teste** (factories) sempre que o teste cria algo; nenhum teste depende de outro.
- **IDs nunca fixos:** os IDs mudam quando o banco é recriado; o teste busca ou cria o produto pela API.
- **Usuário dedicado** para os testes de login inválido e de bloqueio de conta.
- **Anexos criados em memória** (`setInputFiles` com buffer), sem arquivos no repositório.
- Toda chamada de API envia `Accept: application/json` (sem ele, erros de validação viram redirect).

## 12. Rastreabilidade

O ID do cenário faz parte do nome do teste, e os defeitos conhecidos aparecem como anotação:

```ts
test('CMP-03: API recusa produto sem estoque no carrinho', { annotation: { type: 'issue', description: 'BUG-01' } }, async ({ request }) => { /* ... */ });
```

A matriz de cobertura (`docs/coverage.md`) liga cada cenário ao teste automatizado e é entregue ao fim da
Etapa 3.

## 13. Critérios de saída

- Todos os cenários P1 automatizados, ou com exclusão justificada.
- Cada fluxo crítico com happy path, pelo menos 3 negativos e 2 limites.
- Cada teste P1 validado contra mutação manual (o teste falha quando o comportamento quebra).
- Suíte estável: 5 execuções seguidas sem falha intermitente.
- Esteira verde no GitHub Actions, sem nenhuma ferramenta de IA no caminho crítico.
