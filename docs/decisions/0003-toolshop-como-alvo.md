# ADR 0003: Toolshop como aplicação alvo

- Status: Aceito
- Data: 2026-12-26

## Contexto
Um projeto de portfólio precisa de uma aplicação realista para testar, com UI,
API documentada e fluxos de negócio (login, carrinho, checkout).

## Decisão
Testar o Toolshop (Practice Software Testing), do repositório oficial
[testsmith-io/practice-software-testing](https://github.com/testsmith-io/practice-software-testing).

## Alternativas consideradas
- Sites de demonstração simples (SauceDemo, CURA): sem API documentada e com
  poucos fluxos de negócio.
- Uma aplicação própria: tempo gasto construindo a aplicação em vez dos testes.

## Consequências
- API REST com Swagger, que serve como fonte do contrato nos testes de API.
- Usuários de teste e massa de dados criados pelo seed do banco.
- Versões por sprint, incluindo uma com bugs (`sprint5-with-bugs`), que
  permite verificar se os testes realmente detectam falhas.
- O projeto depende da evolução do repositório oficial. A versão usada fica
  fixada (ver ADR 0004).
