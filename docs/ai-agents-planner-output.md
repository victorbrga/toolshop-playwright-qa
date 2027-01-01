# Plano gerado pelo planner: página /account/profile

[English version](en/ai-agents-planner-output.md)

> Saída original do agente **planner**, mantida sem edição a partir da linha abaixo. Os títulos em inglês vêm do formato do
> próprio agente. A análise está em [ai-agents.md](ai-agents.md). O plano oficial do projeto é o [test-plan.md](test-plan.md).

---

## Application Overview

A página `/account/profile` do Toolshop local tem três blocos: dados cadastrais (o e-mail é somente leitura), troca de senha e autenticação em dois fatores (TOTP). São 5 cenários, um teste cada, todos independentes.

**Condições comuns**
- Cada teste usa um cliente novo, criado como em `tests/ui/seed.spec.ts` (projeto `chromium`), e começa logado em `/account/profile`. Os dados são esperados na tela antes de qualquer preenchimento (o formulário aparece vazio por um instante).
- O cliente do seed nasce sem telefone, e a tela exige telefone para salvar o perfil. Os testes de perfil preenchem o telefone.
- "Dado gravado" é provado por recarga da página e `GET /users/me`, ou por um novo login. Mensagem de sucesso sozinha não vale como prova.
- O login expira em cerca de 5 minutos.

**Cenários por risco**

| # | Cenário | Tipo | Risco | Situação hoje |
|---|---|---|---|---|
| 1 | Salvar o perfil não perde dados do cliente | Feliz | Perda de dado de entrega | Deve falhar (bug A) |
| 2 | Dado inválido é recusado e nada é gravado | Negativo | Cadastro corrompido | Comportamento observado correto |
| 3 | Senha atual errada não troca a senha | Negativo | Tomada de conta | Comportamento observado correto (o login posterior com a senha original não foi feito neste caso isolado) |
| 4 | Troca de senha vale no próximo login | Feliz | Cliente sem acesso ou senha antiga ainda válida | Comportamento observado correto |
| 5 | 2FA ativado passa a ser exigido no login | Feliz e negativo | Falsa sensação de proteção | Comportamento observado correto |

**Possíveis bugs observados**

- **A. Salvar o perfil apaga o número da casa (grave, 2 de 2 clientes).** Passos: cliente com `house_number` "1"; preencher o telefone; clicar em "Update Profile". O `PUT /users/{id}` vai sem `house_number` e o `GET /users/me` passa a devolver `"house_number": null`. A tela não mostra o campo.
- **B. Um código TOTP errado na ativação faz o bloco de 2FA sumir (2 de 2).** Passos: digitar 123456 em "Enter TOTP code"; clicar em "Verify TOTP". Sobra só "Error: Invalid TOTP code. Please try again.", sem campo nem botão para tentar de novo. É preciso recarregar, e a chave muda.
- **C. Com 2FA já ativado, a página mostra erro (2 de 2 cargas).** Aparece "Two-Factor Authentication already enabled." junto de "Error: Failed to load TOTP setup details." (`POST /totp/setup` responde 400 e o console registra `TypeError ... 'totp_enabled'`).
- **D. A mensagem de erro anterior continua junto do sucesso na troca de senha (2 de 2).** Passos: enviar com a senha atual errada; corrigir; enviar. Aparecem "Your password is successfully updated!" e o erro antigo.
- **E. Menores:** `TypeError ... reading 'value'` no console ao preencher "New Password" (o medidor de força funciona); campo obrigatório vazio só ganha borda vermelha, sem texto junto ao campo; texto "does not matches".

**Fora dos 5 cenários**
- Telefone com letras e campos obrigatórios vazios (nome, telefone, rua): bloqueados pela tela, sem chamada à API.
- Confirmação diferente, senha fraca e senha igual à atual: recusadas pela API com mensagem.
- Bugs B, C e D: registrados acima, de risco menor que os cenários escolhidos.
- Não verificado: encerramento de outras sessões após trocar a senha (a sessão atual continua com o mesmo token, válido); desativar o 2FA ou recuperar a conta sem o app (nenhuma opção apareceu na página); limite exato de 40 caracteres no nome.

## Test Scenarios

### 1. Perfil do cliente

**Seed:** `tests/ui/seed.spec.ts`

#### 1.1. 1. Salvar o perfil grava as mudanças sem perder dados do cliente

**File:** `tests/ui/profile.spec.ts`

**Steps:**
  1. Risco coberto: o cliente edita um dado e perde outro sem perceber, o que afeta a entrega. Pré-condição: cliente novo, com endereço completo (house_number "1") e sem telefone. Ler e guardar o GET /users/me.
    - expect: address.house_number é "1"
  2. Preencher "Phone" com 0612345678 e "City" com Utrecht. Clicar em "Update Profile".
    - expect: Aparece "Your profile is successfully updated!"
  3. Recarregar a página.
    - expect: "Phone" mostra 0612345678 e "City" mostra Utrecht
  4. Consultar GET /users/me.
    - expect: phone é 0612345678 e address.city é Utrecht
    - expect: address.house_number continua "1" (hoje vem null: bug A, o teste deve falhar aqui)
    - expect: Os demais campos são iguais aos guardados antes de salvar

#### 1.2. 2. Nome acima de 40 caracteres é recusado e nada é gravado

**File:** `tests/ui/profile.spec.ts`

**Steps:**
  1. Risco coberto: dado inválido entra no cadastro, ou uma gravação parcial altera outros campos.
    - expect: Cliente novo logado, com os dados carregados na tela
  2. Preencher "Phone" com 0612345678, "City" com Utrecht e "First name" com 41 letras. Clicar em "Update Profile".
    - expect: Aparece "The first name field must not be greater than 40 characters."
    - expect: Não aparece mensagem de sucesso
  3. Recarregar a página e consultar GET /users/me.
    - expect: "First name" continua Cliente
    - expect: "City" continua Stroe e "Phone" continua vazio

#### 1.3. 3. Senha atual errada não troca a senha

**File:** `tests/ui/profile.spec.ts`

**Steps:**
  1. Risco coberto: alguém com a sessão aberta troca a senha sem conhecer a atual e toma a conta.
    - expect: Cliente novo logado
  2. Preencher "Current Password" com uma senha errada e "New Password" e "Confirm New Password" com a mesma senha forte e única. Clicar em "Change Password".
    - expect: Aparece "Your current password does not matches with the password."
    - expect: Não aparece mensagem de sucesso
  3. Sair pelo menu do usuário ("Sign out") e tentar o login com a nova senha.
    - expect: Aparece "Invalid email or password" e continua em /auth/login
  4. Fazer login com a senha original.
    - expect: Abre /account: a senha original continua valendo

#### 1.4. 4. A troca de senha vale no próximo login

**File:** `tests/ui/profile.spec.ts`

**Steps:**
  1. Risco coberto: a tela diz que trocou, mas o cliente fica sem acesso ou a senha antiga (talvez vazada) continua funcionando.
    - expect: Cliente novo logado
  2. Preencher a senha atual correta e a nova senha forte e única nos dois campos. Clicar em "Change Password".
    - expect: Aparece "Your password is successfully updated!"
  3. Depois que a página recarregar, sair pelo menu e tentar o login com a senha antiga.
    - expect: Aparece "Invalid email or password" e continua em /auth/login
  4. Fazer login com a nova senha.
    - expect: Abre /account e o menu mostra o nome do cliente

#### 1.5. 5. Com 2FA ativado, o login exige um código TOTP válido

**File:** `tests/ui/profile.spec.ts`

**Steps:**
  1. Risco coberto: o cliente acredita estar protegido, mas a conta abre só com a senha ou com qualquer código.
    - expect: Cliente novo logado; o bloco "Set up Two-Factor Authentication" mostra o QR code e a chave
  2. Gerar o código TOTP atual a partir da chave exibida (SHA-1, 6 dígitos, 30 s). Preencher "Enter TOTP code" e clicar em "Verify TOTP".
    - expect: Aparece "TOTP verified and enabled successfully."
  3. Recarregar a página e consultar GET /users/me.
    - expect: totp_enabled é true
    - expect: A seção mostra "Two-Factor Authentication already enabled." (o erro que aparece junto é o bug C e não faz parte deste teste)
  4. Sair pelo menu e fazer login com e-mail e senha.
    - expect: Aparece o campo "TOTP Code" e o cliente ainda não está logado
  5. Informar um código diferente do válido e clicar em "Verify TOTP".
    - expect: Aparece "Invalid TOTP" e continua em /auth/login
  6. Informar o código atual e clicar em "Verify TOTP".
    - expect: Abre /account e o menu mostra o nome do cliente
