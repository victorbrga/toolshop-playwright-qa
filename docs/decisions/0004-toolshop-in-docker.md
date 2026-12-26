# ADR 0004: Toolshop em Docker, local e no CI

- Status: Aceito
- Data: 2026-12-26

## Contexto
O Toolshop tem uma versão pública em practicesoftwaretesting.com, compartilhada
com qualquer pessoa. Ela pode ficar fora do ar, mudar sem aviso ou limitar
requisições, e os dados são alterados por outros usuários ao mesmo tempo.

## Decisão
Os testes e a esteira rodam contra o Toolshop subido com Docker Compose a
partir do repositório oficial, em `localhost` (UI na porta 4200, API na 8091).
O site público é usado apenas para exploração manual e, opcionalmente, por um
job de smoke que não bloqueia o merge.

## Alternativas consideradas
- Só o site público: setup zero, mas a esteira falharia por motivos fora do
  nosso controle (flaky de infraestrutura) e os testes poluiriam dados
  compartilhados.
- Instalação manual (PHP, Node, MariaDB): difícil de reproduzir no CI e em
  outras máquinas.

## Consequências
- Ambiente reprodutível: o mesmo setup na máquina local e no runner.
- Banco recriado com `php artisan migrate:fresh --seed`, com dados previsíveis.
- Setup inicial mais lento (vários containers). A forma exata de subir no CI
  (build a partir do código ou o `docker-compose.prod.yml` com imagens prontas)
  e a versão (`SPRINT`) serão definidas na Etapa 6.
- Requer Docker instalado para rodar o projeto.
