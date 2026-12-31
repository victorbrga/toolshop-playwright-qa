# Sessão 06: ambiente local

[English version](../en/exploratory/2026-12-26-06-local-environment.md)

**Charter:** explorar o Toolshop local pela API e pela tela, com ações que gravam ou expõem dados, para descobrir se
os defeitos do site público se repetem e se as regras de pedido e de autorização resistem a uso indevido.

| | |
|---|---|
| Ambiente | Toolshop local em Docker, versão estável (`sprint5`) |
| Técnicas | Transição de estado, valor limite, tabela de decisão, autorização por papel, concorrência |

## O que foi feito e observado

**Defeitos anteriores:** BUG-01 a BUG-11 se repetiram. No BUG-06, a tela envia a mensagem, recebe 422 e não informa nada.

**Pedidos (`POST /invoices`):**

| Situação | Resposta | Efeito no banco |
|---|---|---|
| Carrinho vazio | 201 | Fatura com total 0 e sem itens |
| Mesmo carrinho comprado de novo | 201 | Mais uma fatura |
| Duas compras simultâneas do mesmo carrinho | 201 e 201 | Duas faturas com o **mesmo número** |
| Carrinho inexistente | 404 | Uma fatura gravada mesmo assim |
| Produto (14,15) + aluguel (136,50) | 201 | Desconto de 15%: 150,65 → 128,05 |

**Estoque:** com 3 unidades em estoque, a API aceitou 5 no carrinho.

**Autorização:**

| Situação | Resultado |
|---|---|
| Criar produto, marca ou categoria **sem token** | **201** |
| Alterar o preço de um produto **sem token** | **200**, e o preço muda |
| Excluir produto sem token / como cliente | 401 / 403 |
| Abrir ou alterar a fatura de outro cliente | 404 |
| Ler a mensagem de outro cliente | 200 com corpo vazio, sem expor dados |
| Responder à mensagem de outro cliente | **201**, e a resposta fica gravada |
| Cadastrar-se enviando `role: admin` | 201, mas o usuário continua sem acesso de administrador |
| Usar o token depois do logout | 401 |

**Bloqueio de conta:** 401 nas três primeiras senhas erradas e 423 a partir da quarta, inclusive com a senha correta.

**Contato:** clique duplo em "Send" grava duas mensagens. A API aceita mensagens de 3 caracteres, embora a tela exija 50.
O máximo é 250. Uma mensagem com HTML aparece como texto para o administrador.

## Achados
- **BUG-12 a BUG-14:** a criação do pedido não protege contra carrinho vazio, repetido ou inexistente.
- **BUG-15 e BUG-16:** o contato aceita envio duplicado, e a API não aplica o mínimo de caracteres.
- **BUG-17:** o Swagger de `GET /users` não documenta o 403.
- **BUG-18 (crítica):** qualquer pessoa altera o catálogo e os preços sem login. O Swagger também não exige autenticação
  nessas rotas, embora exija papel de administrador para excluir.
- **BUG-19:** um cliente responde a mensagens de outro.
- **BUG-20:** a quantidade no carrinho pode passar do estoque.
- **Positivo:** faturas isoladas por cliente, logout que invalida o token e cadastro que ignora o papel enviado.

## Lições de automação
- **O status sozinho engana nos dois sentidos.** No BUG-14, o 404 parece correto, mas sobra uma fatura. Na leitura da
  mensagem alheia, o 200 parece vazamento, mas o corpo vem vazio. O teste precisa conferir o efeito.
- Cidade e estado do pedido precisam corresponder ao retorno de `GET /postcode-lookup`.
- O teste de bloqueio usa um usuário próprio, para não bloquear a conta usada pelos demais.

## Ideias de teste geradas
`CMP-19` a `CMP-25`, `LOG-10`, `CTT-12` a `CTT-14`, `ADM-06`, `REG-04`.
