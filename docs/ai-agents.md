# Test Agents do Playwright: uso e análise

[English version](en/ai-agents.md)

Os Test Agents são três agentes de IA do Playwright: o **planner** explora a tela e escreve um plano, o **generator**
transforma o plano em teste e o **healer** investiga testes que falham. Aqui eles cobriram um fluxo novo, a página de
perfil do cliente, com revisão humana em cada etapa ([ADR 0010](decisions/0010-test-agents.md)).

A IA só participou da escrita. A suíte e a esteira rodam sem ela.

## Resultado

| Agente | Pedido | Entrega | Duração |
|---|---|---|---|
| Planner | Até 5 cenários de maior risco para `/account/profile` | [Plano com 5 cenários](ai-agents-planner-output.md) e o BUG-30 | 9 min |
| Generator | Cenário 3: senha atual errada não troca a senha | PRF-01 | 2 min |
| Generator | Cenário 1: salvar o perfil não perde dados | PRF-02, que demonstra o BUG-30 | 1 min |
| Healer | Consertar uma cópia do PRF-02, que falha por causa do BUG-30 | Manteve a falha e a atribuiu ao site | 1 min |

As durações são só do agente, sem o tempo de revisão. A do planner é a da terceira tentativa; as duas primeiras travaram.

O **BUG-30** é o achado principal: ao salvar o perfil, a loja apaga o número do endereço e mostra uma mensagem de
sucesso. Ele foi reproduzido fora do agente antes de entrar na
[lista de defeitos](bugs.md#defeitos-encontrados).

## O que funcionou

- **Resultado esperado forte.** O pedido exigia provar que o dado foi gravado. O PRF-01 tenta entrar com a senha nova e
  com a original, e o PRF-02 compara o perfil inteiro antes e depois de salvar.
- **Reaproveitamento.** O generator usou a `LoginPage`, as fixtures e os utilitários que já existiam.
- **Depuração pelo navegador.** O "Sign out" não funcionava no teste. Observando a página, o generator descobriu a causa:
  o `signIn` regrava o token a cada carregamento. O PRF-01 passou a entrar pela tela de login.

## O que exigiu revisão

| Problema | Correção |
|---|---|
| A primeira versão do plano mandava salvar sem alterar nada, o que a tela bloqueia quando falta o telefone | Percebido ao reproduzir o bug fora do agente; o plano foi refeito |
| Teste sem o ID do cenário e dentro de um `test.describe` desnecessário | Ajuste manual, e a regra entrou no pedido seguinte |
| O generator não executa o teste que escreve | Execução repetida, lint e verificação de tipos |
| Nada indicava se os testes detectam o defeito | Mutação manual |

**Mutação manual:**

- **PRF-01:** com um site simulado que mostra o erro, mas troca a senha, o teste falhou. Conferir só a mensagem não bastaria.
- **PRF-02:** com o defeito corrigido por simulação, o teste passou. A falha vem do BUG-30, e não do teste.

## O que deu errado

O planner travou nas duas primeiras tentativas, uma delas por 30 minutos. Ele esperava por algo que nunca aconteceria: uma
mensagem que não apareceu e a digitação em um campo somente leitura. O projeto não tinha limite de tempo por ação, e na
exploração não houve um limite de teste para interromper a espera.

A correção foi definir `actionTimeout` em `playwright.config.ts`. Na terceira tentativa, a mesma espera virou um erro em 15
segundos, e o agente seguiu até o fim. A suíte também ganha: uma ação presa falha antes e aponta o elemento.

## Limites desta avaliação

- **O healer conhecia o defeito.** Ele recebeu parte da conversa de trabalho e encontrou o BUG-30 nos documentos. O resultado
  mostra que ele respeita defeitos documentados, não que reconheceria um defeito novo.
- **As instruções do healer pedem para fazer o teste passar**, inclusive ajustando os valores esperados. Por isso, toda
  mudança dele em uma asserção precisa de revisão.
- **Foi um fluxo só**, então as durações não servem como média.

## Quando usar

| Situação | Uso |
|---|---|
| Tela nova ou pouco conhecida | Planner, para levantar cenários e possíveis defeitos |
| Cenário já revisado, em um projeto com padrões definidos | Generator, um cenário por vez |
| Teste quebrado por mudança na tela | Healer, com revisão das asserções |
| Teste pequeno em uma tela conhecida | Escrever à mão |
| Decidir se um teste passou | Nunca a IA: a verificação é sempre código |

## Como repetir

1. Abrir o projeto em um cliente compatível. A configuração do Claude Code está em `.claude/agents/` e `.mcp.json`.
2. Criar um teste de partida (*seed*), que entrega ao agente a página pronta. O usado aqui, em `tests/ui/seed.spec.ts`, foi
   removido no final porque não verifica nenhum cenário:

   ```ts
   import { test, expect } from '../../fixtures/test';
   import { signIn } from '../../utils/session';

   test('seed: cliente logado na página do perfil', async ({ page, customer, customerToken }) => {
     await signIn(page, customerToken);
     await page.goto('/account/profile');

     await expect(page.getByLabel('Email address')).toHaveValue(customer.email);
   });
   ```

3. Pedir o plano ao `playwright-test-planner`, com limite de cenários e a exigência de provar o resultado.
4. Revisar o plano e pedir um cenário por vez ao `playwright-test-generator`.
5. Executar o teste e provar, com uma mutação, que ele detecta o defeito.
