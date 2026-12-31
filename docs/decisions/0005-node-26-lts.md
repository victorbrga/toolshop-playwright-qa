# ADR 0005: Node.js 26 (LTS ativo)

[English version](../en/decisions/0005-node-26-lts.md)

- Status: Aceito
- Data: 2026-12-26

## Contexto
Em 2026-12-26 o Node 26 é o LTS ativo (manutenção a partir de 2027-10-20,
fim de vida em 2029-04-30) e o Node 24 está em Maintenance LTS (fim de vida em
2028-04-30). Fonte: [nodejs/Release](https://github.com/nodejs/Release).

## Decisão
Fixar o Node 26 no `.nvmrc`. O CI lê a versão desse arquivo, para que local e
pipeline usem a mesma.

## Alternativas consideradas
- Node 24: já instalado na máquina de desenvolvimento, mas em manutenção, sem
  novas melhorias.
- `lts/*` no CI: muda sozinho quando sai um novo LTS, e o pipeline pode quebrar
  sem nenhuma alteração no repositório.

## Consequências
- Uma única fonte da versão (`.nvmrc`) para desenvolvimento e CI.
- Quem clonar o projeto precisa do Node 26 instalado.
- Revisar esta decisão quando o Node 26 entrar em manutenção (2027-10).
