# 🧩 Task 020 — Intenção da parte e resultado da conferência no core

- Status: in-review
- Type: feat
- Assignee: sidartaveloso

## Description
Passo 1 do pacote 2026-000004. Traz ao core a intenção de uma parte de documento e o resultado da conferência dela. A forma vem de um mapa de blocos que um consumidor do core já usa numa página: a intenção persuasiva (sentimento e ação) ou funcional (propósito, ação e critério de sucesso observável), a motivação, a informação que a parte promete carregar e a pré-condição. A informação deixa de ser texto livre e passa a apontar para tipos e atributos do registro de tipos.

Pacote: `.opentask/pacotes/2026-000004-escrita-por-intencao/pacote.md`.

## Acceptance criteria
- [x] (A) `IntencaoDaParte` é união discriminada pela natureza: a persuasiva não tem critério de sucesso, a funcional tem, e a troca não compila (teste de tipo) — `IntencaoPersuasiva | IntencaoFuncional` em `packages/core/src/parte.ts`; quatro `@ts-expect-error` em `packages/core/test/parte.test.ts`
- [x] (A) A informação prometida aponta para tipo e atributo que existem no registro; apontar para o que não existe não compila (teste de tipo) — `InformacaoPrometida<TTipos>`, sobre `InformacaoDoRegistro<TTipos>`, com alcance `tipo` ou `atributo`; tipo de fora, atributo de fora e atributo de outro tipo não compilam
- [x] (A) A parte declara a informação vedada, que aponta para tipo e atributo do registro como a prometida; vedar o que o registro não tem não compila (teste de tipo) — `InformacaoVedada<TTipos>` e o campo `informacaoVedada` de `ParteDeDocumento`
- [x] (A) O resultado da conferência tem três valores: cumprida, não cumprida (com o prometido que falta e o vedado que excede) e a confirmar (com o porquê) — `ResultadoDaConferencia<TDescumprimento>`, discriminado por `estado`; `descumprimentos` tem ao menos um `Descumprimento`, de motivo `falta` ou `excede`
- [x] (A) O core segue sem dependências e sem conhecer especialização (teste) — `packages/core/test/dependencias.test.ts` passa; `parte.ts` só importa `./tag.ts` e `./utilitarios.ts`
- [x] (C) Sidarta Veloso aprova os nomes dos tipos — aprovados em 13/12/2026, os dez: os sete primeiros e, depois, `InformacaoDoRegistro`, `InformacaoVedada` e `Descumprimento`
- [x] (A) Exemplos e testes com dados fictícios, sem domínio de consumidor — um livro com prefácio e dedicatória, nos testes, no README e nos comentários
- [x] (A) `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` saem com código 0

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [x] Tipos no core e testes de tipo
- [x] Changeset e documentação

## Notes
Nomes exportados de `@prisma-intent/core`: `IntencaoDaParte`, `IntencaoPersuasiva`, `IntencaoFuncional`, `InformacaoPrometida`, `PrecondicaoDaParte`, `ParteDeDocumento` e `ResultadoDaConferencia`. Com a informação vedada (decisão 4 do pacote, 13/12/2026) entraram `InformacaoDoRegistro`, `InformacaoVedada` e `Descumprimento`, e o campo `informacaoVedada`. Vocabulário dos discriminantes: `natureza` (`persuasiva`, `funcional`), `alcance` (`tipo`, `atributo`), `precondicao` (`dispensada`, `exigida`, com `fatoExterno`), `estado` (`cumprida`, `nao_cumprida`, `a_confirmar`) e `descumprimento` (`falta`, `excede`).

Escolhas da implementação, a confirmar:

- A pré-condição é união (`dispensada` ou `exigida` com o fato externo) em vez de campo opcional.
- A parte não tem identificador nem título: quem declara as partes de um documento (task-019) dá a chave.
- O não cumprido leva uma lista de descumprimentos, cada um dizendo se falta ou se excede, em vez de duas listas que poderiam estar vazias ao mesmo tempo.
- `ResultadoDaConferencia` recebe o tipo do descumprimento, com `Descumprimento` como padrão, para que o parecer de uma intenção persuasiva possa dizer outra coisa.
- Sentimento, ação, propósito e critério de sucesso são `Redacao`.
