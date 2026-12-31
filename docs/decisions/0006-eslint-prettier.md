# ADR 0006: ESLint com eslint-plugin-playwright e Prettier

[English version](../en/decisions/0006-eslint-prettier.md)

- Status: Aceito
- Data: 2026-12-26

## Contexto
Antipadrões comuns em testes (`waitForTimeout`, `expect` sem `await`, testes
sem asserção, `test.only` esquecido) passam despercebidos em revisão manual.

## Decisão
Usar ESLint com `eslint-plugin-playwright` para regras específicas de testes e
Prettier para formatação. Ambos rodam no CI.

## Alternativas consideradas
- Só revisão manual: depende de atenção humana e não escala.
- ESLint para formatação também: mistura estilo com qualidade e gera conflitos;
  o Prettier resolve formatação sem discussão.

## Consequências
- Antipadrões são barrados antes do merge.
- Formatação consistente, sem discussões de estilo em revisão.
- Regras desativadas precisam de justificativa em comentário.
