# 🧩 Task 019 — Sessão de escrita semântica num pacote novo, sobre o registro de tipos

- Status: in-progress
- Type: feat
- Assignee: sidartaveloso

## Description
Passo 3 do pacote 2026-000004: o pacote `@prisma-intent/writing` (nome a aprovar). Ele junta o modelo do documento (as partes, com a intenção de cada uma, declaradas no modelo ou no texto), a sessão de escrita (texto, tags por faixa, objetos declarados com ficha, sugestões, recusas, dúvidas, desfazer), a conferência de cada parte e o contexto de intenção no cursor. Reconhecedor, avaliador e gerador entram como parâmetro; o pacote não chama modelo de linguagem.

Depende das tasks 020 (intenção da parte no core) e 021 (diretiva de bloco no tags).

Pacote: `.opentask/pacotes/2026-000004-escrita-por-intencao/pacote.md`.

## Acceptance criteria
- [ ] (A) O pacote depende só de `@prisma-intent/core` e `@prisma-intent/tags` (teste)
- [ ] (A) As partes podem vir do modelo, do texto ou dos dois; parte exigida pelo modelo e ausente do texto aparece na conferência como não cumprida
- [ ] (A) Parte dentro de parte: o contexto no cursor leva a pilha inteira, da mais ampla à mais interna, e a conferência de cada parte olha só a promessa dela
- [ ] (A) Intenção funcional é conferida contra as tags do texto, sem avaliador; intenção persuasiva fica a confirmar até o parecer de um avaliador, guardado com a procedência
- [ ] (A) Cada operação da sessão devolve o resultado discriminado, e a recusa tem teste: faixa inválida, tag sobreposta, objeto com outro tipo, sugestão já recusada, dúvida inexistente
- [ ] (A) A ficha do objeto sai das tags que o citam; a primeira citação de cada atributo vale
- [ ] (A) Sugestão recusada não volta na mesma faixa
- [ ] (A) Desfazer e refazer voltam ao estado anterior e ao seguinte
- [ ] (A) O contexto no cursor é um objeto tipado: a pilha de partes, os objetos declarados e o que a parte atual ainda não cumpriu
- [ ] (A) Ida e volta com o `@prisma-intent/tags` sem perda
- [ ] (A) Suíte de contrato exportada, rodada contra a implementação do próprio pacote
- [ ] (C) Sidarta Veloso aprova o nome do pacote e os nomes dos dois modos
- [ ] (A) Exemplos e testes com dados fictícios, sem domínio de consumidor
- [ ] (A) `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` saem com código 0

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [ ] Tipos e contrato (`.types.ts`, suíte de contrato)
- [ ] Modelo do documento e conferência
- [ ] Sessão de escrita
- [ ] Contexto no cursor e portas
- [ ] Changeset e README

## Notes
