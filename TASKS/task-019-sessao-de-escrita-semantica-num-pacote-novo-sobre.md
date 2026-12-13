# 🧩 Task 019 — Sessão de escrita semântica num pacote novo, sobre o registro de tipos

- Status: pending
- Type: feat
- Assignee: sidartaveloso

## Description
Implementa o pacote 2026-000004: a sessão de escrita sem interface (texto, tags por faixa, objetos declarados com ficha, sugestões, recusas, dúvidas, desfazer), parametrizada pelo registro de tipos e com os reconhecedores como parâmetro, com suíte de contrato exportada e dependências só no core e no tags.

Pacote: `.opentask/pacotes/2026-000004-sessao-de-escrita-semantica/pacote.md`.

## Acceptance criteria
- [ ] (A) O pacote novo depende só de `@prisma-intent/core` e `@prisma-intent/tags` (teste)
- [ ] (A) Cada operação devolve o resultado discriminado, feito ou recusado com a falha, e a recusa tem teste: faixa inválida, tag sobreposta, objeto com outro tipo, sugestão já recusada, dúvida inexistente
- [ ] (A) A ficha do objeto sai das tags que o citam; a primeira citação de cada atributo vale
- [ ] (A) Reconhecedores entram como parâmetro; sugestão recusada não volta na mesma faixa
- [ ] (A) Desfazer e refazer voltam ao estado anterior e ao seguinte
- [ ] (A) Ida e volta com o `@prisma-intent/tags` sem perda
- [ ] (A) Suíte de contrato exportada, rodada contra a implementação do próprio pacote
- [ ] (A) Exemplos e testes com dados fictícios, sem domínio de consumidor
- [ ] (A) `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` saem com código 0
- [ ] (C) Sidarta Veloso aprova o nome do pacote

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [ ] Tipos e contrato (`.types.ts`, suíte de contrato)
- [ ] Implementação e testes
- [ ] Changeset e README

## Notes
