# Defeitos e sessões exploratórias

[English version](en/bugs.md)

## Defeitos encontrados

Severidade pelo impacto no negócio. As IDs `BUG-xx` são citadas no [plano de testes](test-plan.md).

| ID | Defeito | Severidade | Sessão |
|---|---|---|---|
| BUG-01 | A API aceita produto **sem estoque** no carrinho, e a compra é concluída (fatura gerada) | Crítica | 02, 03 |
| BUG-02 | O limite de 99 unidades vale por requisição: duas adições de 60 deixam o item com 120 | Alta | 02 |
| BUG-03 | Duplo clique em "Add to cart" cria **dois carrinhos**; a tela mostra 2 itens e a API tem 1 | Alta | 02 |
| BUG-04 | `GET /products/{id}/related` retorna **500** para produto inexistente (deveria ser 404) | Média | 02 |
| BUG-05 | Página de produto inexistente fica em branco, sem mensagem de "não encontrado" | Média | 02 |
| BUG-06 | Mensagem de contato só com espaços é rejeitada **em silêncio**, sem aviso | Média | 05 |
| BUG-07 | A busca ignora em silêncio termos com menos de 3 ou mais de 40 caracteres; um emoji conta como 2 | Baixa | 01 |
| BUG-08 | Busca só com espaços é enviada e exibida como "0 products found for '     '" | Baixa | 01 |
| BUG-09 | Cliente logado que abre `/admin/*` vê o formulário de login, com o próprio nome no menu (deveria ver "acesso negado") | Baixa | 03 |
| BUG-10 | Botões sem nome acessível ("mostrar senha", remover item do carrinho) | Média (acessibilidade) | 04 |
| BUG-11 | Mensagens de erro do cartão não são anunciadas por leitores de tela: sem `role="alert"` nem `aria-live` (no login e no contato, são) | Baixa (acessibilidade) | 04 |
| BUG-12 | A API cria pedido com o **carrinho vazio**: fatura de total 0, sem itens | Alta | 06 |
| BUG-13 | O mesmo carrinho pode ser comprado mais de uma vez; compras simultâneas geram duas faturas com o **mesmo número** | Crítica | 06 |
| BUG-14 | Pedido com carrinho inexistente responde 404, mas deixa uma fatura gravada | Alta | 06 |
| BUG-15 | Clique duplo em "Send" no contato envia a mensagem duas vezes | Média | 06 |
| BUG-16 | O mínimo de 50 caracteres do contato existe só na tela; a API aceita 3 | Baixa | 06 |
| BUG-17 | `GET /users` responde 403 para cliente, código ausente no Swagger | Baixa | 06 |
| BUG-18 | Criar e alterar produtos, **inclusive o preço**, e criar marcas e categorias não exige login | Crítica | 06 |
| BUG-19 | Um cliente consegue responder à mensagem de contato de outro | Alta | 06 |
| BUG-20 | A API aceita no carrinho uma quantidade maior que o estoque | Alta | 06 |
| BUG-21 | A API cria pedido com **cartão inválido** (número incompleto, vencido, CVV de 1 dígito); a validação só existe em `/payment/check` | Alta | Automação do CMP-05 |
| BUG-22 | A consulta da fatura devolve o número completo do cartão e o CVV | Alta | Automação do CMP-05 |
| BUG-23 | Abrir o checkout sem nunca ter adicionado um produto não mostra o aviso de carrinho vazio, só as etapas; o console registra um `TypeError` | Baixa | Automação do CMP-04 |
| BUG-24 | No checkout, a resposta do cadastro sobrescreve o endereço que o cliente já digitou, se chegar depois | Média | Automação do CMP-01 |
| BUG-25 | Com a sessão expirada no checkout (o token dura 5 minutos), "Confirm" não faz nada: nenhum aviso nem pedido de login | Alta | Automação do CMP-12 |
| BUG-26 | Buscar antes de a lista inicial carregar mostra a lista inteira como resultado ("141 products found for 'saw'", com 2 corretos) | Média | Automação do CMP-09 |
| BUG-27 | Um cliente comum altera o status do pedido de **outro** cliente (`PUT /invoices/{id}/status`) | Crítica | Automação do ADM-05 |
| BUG-28 | A busca devolve 0 resultados quando o termo tem uma palavra de 1 ou 2 letras, mesmo com o nome exato do produto ("M4 Nuts", "Tape Measure 5m") | Média | Automação do HYB-01 |
| BUG-29 | Um token encerrado no logout **volta a valer** quando um produto é criado, até vencer (5 minutos): a loja limpa todo o cache, inclusive a lista de tokens encerrados. Ocorre com o cache em arquivo, padrão da imagem oficial | Média | Revisão da suíte (ADM-04) |
| BUG-30 | Salvar o perfil **apaga o número do endereço**, e a tela confirma que deu certo: o formulário não tem esse campo, e a API grava o valor vazio (`PUT /users/{id}`) | Alta | Automação do PRF-02 |

## Sessões

Registro dos testes exploratórios feitos além da automação. Cada sessão tem um **charter**, ou seja, um
objetivo com foco definido:

> *Explorar [área] com [recurso] para descobrir [tipo de informação].*

A sessão registra o que foi feito, os bugs e as dúvidas encontrados, e as ideias de teste geradas. Isso vale
mesmo para o que ainda não virou teste automatizado.

| # | Data | Charter (resumo) | Achados |
|---|---|---|---|
| [01](exploratory/2026-12-26-01-search.md) | 2026-12-26 | Busca com entradas vazias, extremas e maliciosas | 3 |
| [02](exploratory/2026-12-26-02-cart.md) | 2026-12-26 | Carrinho com quantidades limite, item sem estoque e ações repetidas | 3 |
| [03](exploratory/2026-12-26-03-checkout.md) | 2026-12-26 | Checkout com carrinho inválido, pagamento inválido e autorização | 3 |
| [04](exploratory/2026-12-26-04-login.md) | 2026-12-26 | Login com entradas inválidas, só teclado e mobile | 2 |
| [05](exploratory/2026-12-26-05-contact.md) | 2026-12-26 | Contato com entradas extremas, unicode e anexos inválidos | 2 |
| [06](exploratory/2026-12-26-06-local-environment.md) | 2026-12-26 | Pedidos, autorização e regras no ambiente local, com ações que gravam dados | 9 |

## Testes restritos ao ambiente local

Testes que gravam conteúdo malicioso, bloqueiam contas ou tentam acessar dados de outras pessoas foram feitos somente no
Toolshop local em Docker ([sessão 06](exploratory/2026-12-26-06-local-environment.md)), porque o site público é compartilhado.
