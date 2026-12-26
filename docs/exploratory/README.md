# Sessões exploratórias

Registro dos testes exploratórios feitos além da automação. Cada sessão tem um **charter**, ou seja, um
objetivo com foco definido:

> *Explorar [área] com [recurso] para descobrir [tipo de informação].*

A sessão registra o que foi feito, os bugs e as dúvidas encontrados, e as ideias de teste geradas. Isso vale
mesmo para o que ainda não virou teste automatizado.

## Sessões

| # | Data | Charter (resumo) | Achados |
|---|---|---|---|
| [01](2026-12-26-01-search.md) | 2026-12-26 | Busca com entradas vazias, extremas e maliciosas | 3 |
| [02](2026-12-26-02-cart.md) | 2026-12-26 | Carrinho com quantidades limite, item sem estoque e ações repetidas | 3 |
| [03](2026-12-26-03-checkout.md) | 2026-12-26 | Checkout com carrinho inválido, pagamento inválido e autorização | 3 |
| [04](2026-12-26-04-login.md) | 2026-12-26 | Login com entradas inválidas, só teclado e mobile | 2 |
| [05](2026-12-26-05-contact.md) | 2026-12-26 | Contato com entradas extremas, unicode e anexos inválidos | 2 |

## Defeitos encontrados

Severidade pelo impacto no negócio. As IDs `BUG-xx` são citadas no [plano de testes](../test-plan.md).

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
| BUG-11 | Mensagens de erro sem `role="alert"` no login e no cartão (no contato, têm) | Baixa (acessibilidade) | 04 |

> **Atenção:** o site público exibe o banner "Practice Black Box Testing & Bug Hunting" e pode conter bugs
> propositais. Antes de automatizar, confirmar no ambiente local (sprint sem bugs) quais defeitos existem de
> fato. O resultado esperado de cada teste depende disso.

## Fora do site público (por ética)

Testes que gravam conteúdo malicioso ou acessam dados de outras pessoas **não** foram feitos no ambiente
compartilhado. Eles ficam para o Toolshop local em Docker:
- XSS armazenado (no contato, um payload ficaria salvo e seria exibido para outras pessoas)
- Injeção em campos de texto
- IDOR (acessar a fatura de outro usuário pelo ID)
- Bloqueio de conta após tentativas de login inválidas
- Reuso de token depois do logout
