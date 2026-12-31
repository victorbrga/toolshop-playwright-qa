# Plano de testes

[English version](en/test-plan.md)

Este plano define o que é testado no Toolshop, em qual camada, com qual prioridade e qual resultado prova que o
comportamento está correto. Os cenários nasceram da [exploração](exploration.md) e das
[sessões exploratórias](bugs.md).

## Como ler este plano

| Sigla ou termo | Significado |
|---|---|
| CMP, LOG, CTT, ADM, REG, HYB, PRF, ACC | Prefixo do cenário: compra, login, contato, administração, cadastro, híbrido, perfil e acessibilidade |
| BUG-xx | Defeito encontrado na loja, descrito em [bugs.md](bugs.md) |
| P1 e P2 | Prioridade. P1 causa prejuízo, expõe dados ou impede um fluxo crítico; P2 atrapalha o cliente com impacto menor |
| Entrega 1 e 2 | Essencial (os P1 e os negativos dos fluxos críticos) e Expansão (os demais P2) |
| UI, API e Híbrido | Camada que verifica o cenário: a tela, a API, ou as duas juntas |
| EP | Partição de equivalência: entradas que devem se comportar igual formam um grupo, e um valor de cada grupo é testado |
| BVA | Análise de valor limite: testar nos limites, como 99 e 100 |
| Tabela de decisão | Combinações de condições e o resultado de cada uma |
| Transição de estado | Testar a passagem entre estados, como carrinho → pedido |
| Mutação | Quebrar uma regra de propósito para ver se o teste falha |
| Oráculo | O que prova que o resultado está certo, e não só que a página carregou |
| KLM | Modelo de tempo para tarefas manuais, usado na estimativa da seção 12 |

## 1. Objetivo

Dar confiança para mudar a loja sem quebrar o que sustenta o negócio: **vender e cobrar certo**, **proteger contas e
dados** e **receber o contato do cliente**.

## 2. Riscos do produto

A prioridade vem do risco: probabilidade de falha × impacto no negócio.

| Risco | Probabilidade | Impacto | Cenários principais |
|---|---|---|---|
| R1. Vender produto sem estoque ou acima do limite | Alta (defeitos encontrados) | Alto | CMP-02, CMP-03, CMP-07, CMP-08, CMP-25 |
| R2. Cobrar um valor errado | Alta (defeitos encontrados) | Alto | CMP-01, CMP-19, ADM-06 |
| R3. Criar pedido duplicado, vazio, órfão ou sem pagamento válido | Alta (defeitos encontrados) | Alto | CMP-10, CMP-11, CMP-20, CMP-21, CMP-22, CMP-26 |
| R4. Expor dados ou funções de outro usuário | Alta (defeitos encontrados) | Alto | CMP-15, LOG-08, LOG-09, ADM-01 a ADM-04, ADM-06, ADM-07, CMP-27, CTT-14, REG-04, LOG-15 |
| R5. Impedir o cliente de entrar ou facilitar invasão | Média | Alto | LOG-01, LOG-02, LOG-03, LOG-10, PRF-01 |
| R6. Perder mensagens de clientes sem avisar | Média | Médio | CTT-01, CTT-07, CTT-08 |
| R7. Perder dados do cadastro sem avisar | Alta (defeito encontrado) | Médio | PRF-02 |

## 3. Escopo

**Fluxos críticos:** compra, login e sessão, contato.
**Apoio:** autorização da área administrativa e regras de cadastro, pela API, e perfil do cliente, pela tela.

| Fora do escopo | Motivo |
|---|---|
| Performance e carga | Pedem outra ferramenta e um ambiente dimensionado |
| Firefox e WebKit | O risco está nas regras de negócio, não na renderização; o Chromium cobre os fluxos |
| Login com Google e 2FA | Dependem de provedor externo ou de infraestrutura própria |
| Cadastro pela tela | As regras são verificadas pela API, com menor custo |
| Filtros, ordenação, favoritos, idioma e chat | Baixo impacto na receita e na segurança |
| Ordem das mudanças de status do pedido | A API aceita qualquer troca entre status válidos e não há regra documentada para usar como referência |
| XSS na busca (CMP-14) e injeção no login (LOG-11) | A proteção é do Angular e do Laravel; o esforço vai para as regras da própria loja. Os números não foram reaproveitados |
| Desconto ecológico de 5%, dado quando mais da metade dos itens tem nota de CO₂ A ou B | A regra foi encontrada no código da loja, sem documentação para usar como referência; o CMP-19 usa produtos fora dela, para medir só os 15% |

## 4. Estratégia

### 4.1 Camadas

| Camada | O que verifica |
|---|---|
| **API** | Regras de negócio, limites, autorização e erros |
| **UI** | Jornada do cliente, mensagens na tela, teclado e mobile |
| **Híbrido** | Consistência: a API prepara o estado e a tela mostra, ou o contrário |

Cada regra é testada na camada mais baixa que consegue prová-la. A tela entra quando o risco está nela: o bloqueio de
produto sem estoque, por exemplo, existe na tela (CMP-02) e falta na API (CMP-03), então os dois são testados.

### 4.2 Prioridades e entregas

**P1** é o que causa prejuízo, expõe dados ou impede um fluxo crítico. **P2** é o que atrapalha o cliente, mas tem impacto menor
ou outro caminho.

| Entrega | Conteúdo | API | UI | Híbrido | Total |
|---|---|---|---|---|---|
| **1. Essencial** | Todos os P1 e os negativos que completam os fluxos críticos | 29 | 10 | 1 | 40 |
| **2. Expansão** | Demais P2: acessibilidade, mobile, validações e consistência | 7 | 23 | 3 | 33 |

**A suíte principal, com as duas entregas, roda na esteira** (`npm run test:ci`) em cada pull request. Os testes que
demonstram defeitos conhecidos ficam em um workflow separado (seção 10). A tag `@extended` identifica a Entrega 2.

### 4.3 Técnicas de design

| Técnica | Aplicação |
|---|---|
| Partição de equivalência (EP) | Credenciais, papéis de usuário, formatos de entrada |
| Análise de valor limite (BVA) | Quantidade 0/1/99/100, mensagem 49/50 e 250/251, senha 7/8, 3ª e 4ª tentativa de login |
| Tabela de decisão | Entrada de itens no carrinho e desconto (seção 5) |
| Transição de estado | Carrinho → pedido, logado ↔ deslogado, conta ativa → bloqueada |
| Erro e recuperação | Falha no pagamento, sessão expirada, clique duplo |

### 4.4 Oráculos

Todo cenário P1 comprova o **resultado de negócio**, e não só a mudança da tela. Na compra, a mensagem "Thanks for your
order!" não basta: a fatura precisa existir na API com o item, a quantidade e o total certos. Em cenários negativos, o
teste confirma também que **nada foi gravado**.

## 5. Compra

| ID | Cenário | Técnica | Camada | Prior. | Entrega | Resultado esperado |
|---|---|---|---|---|---|---|
| CMP-01 | Cliente logado conclui uma compra | Transição de estado | UI | P1 | 1 | Número da fatura na tela, carrinho vazio e fatura na API com item, quantidade e total corretos |
| CMP-02 | Tela impede adicionar produto sem estoque | EP | UI | P1 | 1 | "Out of stock" visível e "Add to cart" desabilitado |
| CMP-03 | API recusa produto sem estoque `BUG-01` | Tabela de decisão | API | P1 | 1 | 422 e item ausente no carrinho |
| CMP-04 | Tela não avança com carrinho vazio | Transição de estado | UI | P2 | 2 | Sem opção de avançar e nenhuma chamada a `/invoices` |
| CMP-05 | Dados de cartão inválidos são recusados | EP | API | P1 | 1 | 422 com um erro para cada campo inválido |
| CMP-06 | Quantidade negativa ou decimal é recusada | EP | API | P1 | 1 | 422 e carrinho inalterado |
| CMP-07 | Limites de quantidade em produto com estoque de sobra: 0, 1, 99 e 100 | BVA | API | P1 | 1 | 1 e 99 aceitas; 0 e 100 recusadas com 422 |
| CMP-08 | Adições repetidas respeitam o limite de 99 `BUG-02` | BVA | API | P1 | 1 | Após 60 + 60, a segunda adição é recusada e o item continua com 60 |
| CMP-09 | Busca com 2, 3, 40 e 41 caracteres orienta o usuário `BUG-07` | BVA | UI | P2 | 2 | 3 e 40 pesquisam; 2 e 41 exibem um aviso |
| CMP-10 | Clique duplo em "Add to cart" cria um só carrinho `BUG-03` | Erro e recuperação | UI | P1 | 1 | Um único `POST /carts` e contador da tela igual à quantidade na API |
| CMP-11 | Falha no pagamento não gera pedido | Erro e recuperação | UI | P1 | 1 | Erro visível, nenhuma chamada a `/invoices` e carrinho preservado |
| CMP-12 | Sessão expirada no checkout preserva o carrinho `BUG-25` | Transição de estado | UI | P2 | 2 | Pede novo login, mantém os itens e não cria pedido |
| CMP-13 | Clique duplo em "Confirm" gera uma só fatura `BUG-13` | Erro e recuperação | UI | P2 | 2 | Exatamente uma fatura nova na API |
| CMP-15 | Cliente não acessa a fatura de outro cliente | EP | API | P1 | 1 | 404 e nenhum dado da fatura na resposta |
| CMP-16 | Total na tela é igual ao calculado com os preços da API | EP | Híbrido | P2 | 2 | Valores iguais, centavo a centavo |
| CMP-17 | Produto inexistente mostra "não encontrado" `BUG-05` | EP | UI | P2 | 2 | Mensagem visível, sem página em branco |
| CMP-18 | Compra completa em viewport mobile | Transição de estado | UI | P2 | 2 | Mesmo resultado do CMP-01 |
| CMP-19 | Desconto de 15% ao combinar produto e aluguel | Tabela de decisão | API | P1 | 1 | Total da fatura = subtotal − 15%, arredondado em centavos |
| CMP-20 | API recusa pedido com carrinho vazio `BUG-12` | Transição de estado | API | P1 | 1 | 422 e nenhuma fatura criada |
| CMP-21 | Um carrinho gera um único pedido `BUG-13` | Transição de estado | API | P1 | 1 | Segunda compra recusada e uma única fatura criada |
| CMP-22 | Carrinho inexistente não deixa fatura gravada `BUG-14` | Erro e recuperação | API | P1 | 1 | 404 e total de faturas inalterado |
| CMP-23 | Apenas um "Thor Hammer" por carrinho | BVA | API | P2 | 2 | A segunda unidade é recusada com 400 |
| CMP-24 | Relacionados de um produto inexistente `BUG-04` | EP | API | P2 | 2 | 404, sem detalhes internos na resposta |
| CMP-25 | A quantidade não pode passar do estoque `BUG-20` | BVA | API | P1 | 1 | Estoque de 3: aceita 3 e recusa 4 com 422 |
| CMP-26 | API recusa pedido com cartão inválido `BUG-21` | EP | API | P1 | 1 | 422 e nenhuma fatura criada |
| CMP-27 | A fatura não devolve os dados completos do cartão `BUG-22` | EP | API | P1 | 1 | Resposta sem o número completo do cartão e sem o CVV |
| CMP-28 | Checkout aberto sem carrinho avisa que está vazio `BUG-23` | Transição de estado | UI | P2 | 2 | "The cart is empty." visível |
| CMP-29 | Endereço digitado no checkout não é sobrescrito `BUG-24` | Erro e recuperação | UI | P2 | 2 | Com a resposta do cadastro atrasada, o campo mantém o que o cliente digitou |
| CMP-30 | Busca feita antes de a lista carregar mostra só o resultado `BUG-26` | Erro e recuperação | UI | P2 | 2 | Com a lista inicial atrasada, a tela mostra só os produtos da busca |
| CMP-31 | Busca com uma palavra curta do nome encontra o produto `BUG-28` | EP | API | P2 | 2 | O produto criado aparece com e sem a palavra de 2 letras |

**Decisão: entrada de itens no carrinho**

| Em estoque? | Quantidade de 1 a 99? | Total do item ≤ 99? | Resultado | Cenário |
|---|---|---|---|---|
| Sim | Sim | Sim | Adiciona | CMP-07 |
| Sim | Sim | Não | Recusa | CMP-08 |
| Sim | Não | – | Recusa | CMP-06, CMP-07 |
| Não | – | – | Recusa | CMP-03 |

**Decisão: desconto do carrinho (CMP-19)**

| Tem produto? | Tem aluguel? | Desconto |
|---|---|---|
| Sim | Não | Nenhum |
| Não | Sim | Nenhum |
| Sim | Sim | 15% |

## 6. Login e sessão

| ID | Cenário | Técnica | Camada | Prior. | Entrega | Resultado esperado |
|---|---|---|---|---|---|---|
| LOG-01 | Credenciais válidas levam à área da conta | EP | UI | P1 | 1 | Heading "My account" e nome do cliente no menu |
| LOG-02 | Senha inválida é recusada | EP | UI | P1 | 1 | "Invalid email or password" e nenhum token salvo |
| LOG-03 | A resposta não revela se o e-mail existe | EP | API | P1 | 1 | Mesmo status (401) e mesma mensagem para senha errada e e-mail inexistente |
| LOG-04 | Campos vazios são sinalizados | EP | UI | P2 | 1 | Mensagem em cada campo e `aria-invalid="true"` |
| LOG-05 | E-mail com formato inválido não é enviado | EP | UI | P2 | 2 | "Email format is invalid" e nenhuma chamada a `/users/login` |
| LOG-06 | Espaços em volta do e-mail são ignorados | EP | UI | P2 | 2 | Login concluído |
| LOG-07 | E-mail e senha com 300 caracteres não causam erro interno | BVA | API | P2 | 2 | 401 |
| LOG-08 | Rotas protegidas exigem um token válido | EP | API | P1 | 1 | 401 sem token e com token inválido |
| LOG-09 | O token deixa de valer após o logout | Transição de estado | API | P1 | 1 | 401 ao reutilizar o token |
| LOG-10 | Três senhas erradas bloqueiam a conta | BVA | API | P1 | 1 | 401 até a 3ª tentativa; 423 a partir da 4ª, inclusive com a senha correta |
| LOG-12 | Logout encerra a sessão na tela | Transição de estado | UI | P2 | 2 | "Voltar" no navegador não exibe dados da conta |
| LOG-13 | Login usando apenas o teclado | EP | UI | P2 | 2 | Login concluído com Tab e Enter |
| LOG-14 | Login em viewport mobile | EP | UI | P2 | 2 | Mesmo resultado do LOG-01 |
| LOG-15 | O token encerrado continua inválido depois que um produto é criado `BUG-29` | Transição de estado | API | P2 | 2 | 401 após o logout e também após a criação do produto |

## 7. Contato

| ID | Cenário | Técnica | Camada | Prior. | Entrega | Resultado esperado |
|---|---|---|---|---|---|---|
| CTT-01 | Cliente logado envia uma mensagem | EP | UI | P1 | 1 | Confirmação na tela e mensagem na lista do cliente, pela API |
| CTT-02 | Visitante envia uma mensagem | EP | UI | P2 | 2 | Confirmação na tela |
| CTT-03 | Campos obrigatórios vazios são sinalizados | EP | UI | P2 | 2 | Um alerta para cada campo obrigatório |
| CTT-04 | E-mail inválido do visitante é recusado | EP | UI | P2 | 2 | "Email format is invalid" e nada enviado |
| CTT-05 | Anexo que não é `.txt` é recusado | EP | UI | P2 | 2 | "File should have a txt extension." |
| CTT-06 | Anexo `.txt` com conteúdo é recusado | EP | UI | P2 | 2 | "File should be empty." |
| CTT-07 | Mensagem só com espaços exibe erro `BUG-06` | EP | UI | P2 | 1 | Alerta visível para o usuário |
| CTT-08 | Limite mínimo na tela: 49 e 50 caracteres | BVA | UI | P1 | 1 | 49 exibe o alerta de mínimo; 50 envia |
| CTT-09 | Limite máximo na API: 250 e 251 caracteres | BVA | API | P1 | 1 | 250 aceita; 251 recusada com 422 |
| CTT-10 | Acentos e emoji no nome são preservados | EP | Híbrido | P2 | 2 | Nome salvo idêntico ao digitado |
| CTT-11 | HTML na mensagem aparece como texto para o administrador | EP | Híbrido | P2 | 2 | Texto literal, sem elemento injetado na página |
| CTT-12 | Clique duplo em "Send" envia uma só mensagem `BUG-15` | Erro e recuperação | UI | P2 | 2 | Exatamente uma mensagem nova na API |
| CTT-13 | A API aplica o mínimo de 50 caracteres `BUG-16` | BVA | API | P1 | 1 | 49 recusada com 422; 50 aceita |
| CTT-14 | Cliente não responde à mensagem de outro cliente `BUG-19` | EP | API | P1 | 1 | 403 ou 404 e nenhuma resposta gravada |

## 8. Autorização, cadastro, perfil, consistência e acessibilidade

| ID | Cenário | Técnica | Camada | Prior. | Entrega | Resultado esperado |
|---|---|---|---|---|---|---|
| ADM-01 | Lista de usuários sem token | EP | API | P1 | 1 | 401 |
| ADM-02 | Lista de usuários com token de cliente | EP | API | P1 | 1 | 403 |
| ADM-03 | Lista de usuários com token de administrador | EP | API | P1 | 1 | 200 com a lista |
| ADM-04 | Cliente vê apenas as próprias faturas | EP | API | P1 | 1 | Todas as faturas com o `user_id` do cliente |
| ADM-05 | Status de pedido desconhecido é recusado | EP | API | P2 | 2 | 422 e status anterior mantido |
| ADM-06 | Só o administrador altera o catálogo e os preços `BUG-18` | EP | API | P1 | 1 | 401 sem token, 403 como cliente, e preço inalterado |
| ADM-07 | Cliente não altera o status do pedido de outro cliente `BUG-27` | EP | API | P1 | 1 | 403 ou 404 e status inalterado |
| REG-01 | Regras de senha no cadastro | BVA e EP | API | P1 | 1 | 422 com a regra violada: 7 caracteres, sem maiúscula, sem número, sem símbolo; 8 caracteres válidos aceitos |
| REG-02 | E-mail já cadastrado é recusado | EP | API | P1 | 1 | 409 |
| REG-03 | Campos obrigatórios ausentes no cadastro | EP | API | P2 | 2 | 422 com um erro por campo |
| REG-04 | Cadastro com `role: admin` não concede privilégio | EP | API | P1 | 1 | Usuário criado recebe 403 em `GET /users` |
| HYB-01 | Produto criado pela API aparece na busca da loja | EP | Híbrido | P1 | 1 | Mesmo nome e mesmo preço na tela |
| PRF-01 | Senha atual errada não troca a senha | EP | UI | P2 | 2 | Erro na tela, login recusado com a senha nova e aceito com a original |
| PRF-02 | Salvar o perfil não perde dados do cliente `BUG-30` | EP | UI | P2 | 2 | Telefone e cidade gravados, e todos os outros dados iguais, pela API |
| ACC-01 | Botões só com ícone têm nome acessível `BUG-10` | EP | UI | P2 | 2 | "Mostrar senha" e remover item do carrinho encontrados pelo papel e pelo nome |

## 9. Ambiente e dados

- **Ambiente:** Toolshop local em Docker, na versão 2.5 (`sprint5`). O site público foi usado só para exploração.
- **Dados:** cada teste cria, pela API, os dados que altera e não depende de outro. Alguns só leem contas e produtos que já vêm
  com a loja. IDs nunca são fixos no código.
- **Usuário próprio** para o bloqueio de conta, porque o bloqueio afetaria os outros testes.
- **Credenciais** em variáveis de ambiente.

## 10. Defeitos conhecidos

Os cenários marcados com `BUG-xx` ([lista completa](bugs.md#defeitos-encontrados)) descrevem o comportamento **correto**, então falham enquanto o
defeito existir. A falha não é escondida nem invertida:

- os testes recebem a tag `@known-defect` e rodam em um workflow próprio (`known-defects.yml`), iniciado manualmente;
- a suíte principal não os inclui, então um vermelho nela indica sempre uma regressão nova;
- quando o defeito é corrigido, o teste passa, perde a tag e entra na suíte principal.

Quatro defeitos de severidade baixa ficam registrados, mas sem teste automatizado:

| Defeito | Motivo |
|---|---|
| BUG-08. Busca só com espaços é enviada | Efeito apenas visual, sem prejuízo ao cliente; os limites da busca estão no CMP-09 |
| BUG-09. Cliente em `/admin/*` vê o formulário de login | O risco é o acesso aos dados, e o ADM-02 comprova o bloqueio na API |
| BUG-11. Erro do cartão não é anunciado por leitores de tela | Baixa prioridade; a recusa de cartão inválido está no CMP-05 |
| BUG-17. Resposta 403 ausente no Swagger | O defeito é da documentação; o comportamento está correto e é verificado no ADM-02 |

## 11. Confiabilidade da suíte

Um teste instável (flaky) passa e falha sem mudança no código, e tira a credibilidade de toda a suíte.

| Prática | Como |
|---|---|
| **Prevenir** | Sem espera fixa, locators por papel e dados próprios, com regras de lint que barram os antipadrões |
| **Detectar antes do merge** | Teste novo ou alterado roda repetido, com `--repeat-each` |
| **Detectar na esteira** | O retry serve para gravar o trace; com `--fail-on-flaky-tests`, passar só na repetição reprova a execução |
| **Acompanhar** | Histórico entre execuções no relatório Allure |
| **Provar que o teste detecta falhas** | Mutação manual: uma regra é quebrada de propósito, e o teste P1 precisa falhar |

### Mutações registradas

Nos testes que passam, uma regra da loja foi quebrada e o teste precisava falhar:

| Teste | O que foi quebrado |
|---|---|
| LOG-01 | O login passa a responder 401; o cadastro devolve outro nome |
| LOG-02 | A API aceita a senha errada |
| LOG-03 | A mensagem muda quando o e-mail não existe |
| LOG-08 | A rota de faturas deixa de exigir login |
| LOG-09 | O logout não encerra o token |
| LOG-10 | O bloqueio passa a exigir quatro erros |
| CTT-01 | A API responde sucesso sem gravar a mensagem |
| CTT-05 e CTT-06 | A validação do anexo é removida |
| CTT-08 e CTT-09 | Os limites mudam em um caractere: mínimo 49 e 51, máximo 251 |
| CTT-10 | Os acentos do nome se perdem |
| CTT-11 | O HTML da mensagem é interpretado pela página |
| ADM-04 | A lista de faturas deixa de filtrar por cliente |
| PRF-01 | A tela recusa a troca, mas a senha muda |

Nos testes que demonstram defeitos, a prova é a inversa: com o defeito corrigido temporariamente, o teste precisava passar. Foi
feita, entre outros, em CMP-03, CMP-08, CMP-20 a CMP-22, CMP-24, CMP-25, CMP-27 a CMP-30, CTT-07, CTT-12 a CTT-14, ADM-06,
ADM-07, LOG-15, ACC-01 e PRF-02.

### Custo de repetir a suíte na mão

É uma **estimativa**, e não uma medição. As quantidades foram contadas em uma execução da suíte principal (65 testes); os
segundos por ação são suposições.

| Ação | Quantidade | Tempo suposto | Total |
|---|---|---|---|
| Ação na tela (clicar, preencher, navegar) | 144 | 5 s | 12 min |
| Conferência de um resultado | 172 | 5 s | 14 min |
| Requisição à API, com a coleção já pronta no Postman | 159 a 260 | 30 s | 80 a 130 min |
| **Uma rodada** | | | **1h45 a 2h35** |

O menor valor reaproveita contas e produtos entre os testes; o maior cria dados novos para cada um, como a suíte faz. Os 5
segundos por ação na tela são próximos do modelo KLM (*Keystroke-Level Model*, de Card, Moran e Newell), que soma o tempo de
pensar, apontar, clicar e digitar. O item que mais pesa é o da API: com 15 segundos por requisição, a menor estimativa cai para
cerca de 1h05.

Na esteira, a mesma suíte leva de 30 a 46 segundos. A conta não inclui o tempo de escrever e manter os testes, que é o custo da
automação. O ganho aparece na repetição.

## 12. Rastreabilidade e relatório

O ID do cenário abre o nome do teste. Nas jornadas longas (CMP-01 e CMP-04), as etapas usam `test.step` em linguagem de
negócio, então o relatório mostra em que ponto houve a falha:

```ts
test('CMP-01: cliente logado conclui uma compra', async ({ page }) => {
  await test.step('Dado um cliente logado com um produto no carrinho', async () => { /* ... */ });
  await test.step('Quando conclui o checkout', async () => { /* ... */ });
  await test.step('Então a fatura existe com o total correto', async () => { /* ... */ });
});
```

## 13. Critérios de saída

- Todos os cenários da Entrega 1 automatizados.
- Cada teste P1 da suíte principal comprovado por mutação manual.
- Cinco execuções seguidas da suíte principal, sem falha e sem teste instável.
- Suíte principal verde no GitHub Actions, com relatório publicado.
- Defeitos conhecidos registrados com severidade e ligados ao cenário que os demonstra, ou ao motivo de não terem um.
