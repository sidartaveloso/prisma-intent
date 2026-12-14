# 🧩 Task 020 — Intenção da parte e resultado da conferência no core

- Status: in-progress
- Type: feat
- Assignee: sidartaveloso

## Description
Passo 1 do pacote 2026-000004. Traz ao core a intenção de uma parte de documento e o resultado da conferência dela. A forma vem de um mapa de blocos que um consumidor do core já usa numa página: a intenção persuasiva (sentimento e ação) ou funcional (propósito, ação e critério de sucesso observável), a motivação, a informação que a parte promete carregar e a pré-condição. A informação deixa de ser texto livre e passa a apontar para tipos e atributos do registro de tipos.

Pacote: `.opentask/pacotes/2026-000004-escrita-por-intencao/pacote.md`.

## Acceptance criteria
- [ ] (A) `IntencaoDaParte` é união discriminada pela natureza: a persuasiva não tem critério de sucesso, a funcional tem, e a troca não compila (teste de tipo)
- [ ] (A) A informação prometida aponta para tipo e atributo que existem no registro; apontar para o que não existe não compila (teste de tipo)
- [ ] (A) O resultado da conferência tem três valores: cumprida, não cumprida (com o que falta) e a confirmar (com o porquê)
- [ ] (A) O core segue sem dependências e sem conhecer especialização (teste)
- [ ] (C) Sidarta Veloso aprova os nomes dos tipos
- [ ] (A) Exemplos e testes com dados fictícios, sem domínio de consumidor
- [ ] (A) `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` saem com código 0

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [ ] Tipos no core e testes de tipo
- [ ] Changeset e documentação

## Notes
