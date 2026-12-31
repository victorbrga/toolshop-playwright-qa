# ADR 0004: Toolshop em Docker, local e no CI

[English version](../en/decisions/0004-toolshop-in-docker.md)

- Status: Aceito
- Data: 2026-12-26 (atualizado em 2026-12-30: versão e forma de subir)

## Contexto
O Toolshop tem uma versão pública em practicesoftwaretesting.com, compartilhada
com qualquer pessoa. Ela pode ficar fora do ar, mudar sem aviso ou limitar
requisições, e os dados são alterados por outros usuários ao mesmo tempo.

## Decisão
Os testes e a esteira rodam contra o Toolshop subido com Docker Compose, em
`localhost` (UI na porta 4200, API na 8091). O `docker-compose.yml` deste
projeto usa as imagens oficiais da versão 2.5, com o comando `npm run toolshop`.
O site público é usado apenas para exploração manual e, opcionalmente, por um
job de smoke que não bloqueia o merge.

## Alternativas consideradas
- Só o site público: setup zero, mas a esteira falharia por motivos fora do
  nosso controle (flaky de infraestrutura) e os testes poluiriam dados
  compartilhados.
- Clonar o repositório oficial e montar as imagens a partir do código: exige um
  segundo repositório, e o código muda sem aviso. No Windows, a API também ficou
  cerca de 10 vezes mais lenta (0,35 s por chamada, contra 0,04 s), porque lê o
  código de uma pasta do Windows.
- Instalação manual (PHP, Node, MariaDB): difícil de reproduzir no CI e em
  outras máquinas.

## Consequências
- Ambiente reprodutível: o mesmo setup na máquina local e no runner.
- Banco recriado a cada `npm run toolshop`, com dados previsíveis.
- Versão fixa: uma mudança no Toolshop não quebra os testes sem aviso. Atualizar
  exige trocar a versão no `docker-compose.yml` e rodar a suíte de novo.
- As imagens são só para processadores Intel/AMD; em Mac com chip Apple, rodam
  por emulação, mais devagar.
- Requer Docker instalado para rodar o projeto.
