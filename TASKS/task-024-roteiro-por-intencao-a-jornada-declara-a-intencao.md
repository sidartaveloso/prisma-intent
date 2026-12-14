# 🧩 Task 024 — Roteiro por intenção: a jornada declara a intenção de cada cena e a conferência diz o que não cumpriu

- Status: pending
- Type: feat
- Assignee: sidartaveloso

## Description
Passos 1 e 2 do pacote 2026-000005. Uma jornada é um roteiro executável: personagens percorrem os casos de uso de um sistema, cena por cena. Hoje a cena não declara para que existe, e conferir uma jornada contra o que ela promete é trabalho feito à mão.

Esta task desenha e cria o `@prisma-intent/journey`: a jornada declara a abertura, as cenas e o desfecho; a cena é uma `ParteDeDocumento` do core, com quem age, quem causa, a história, as conferências, as garantias e a origem de cada texto; e a conferência devolve, cena por cena, cumprida, não cumprida ou a confirmar.

Pacote: `.opentask/pacotes/2026-000005-roteiro-por-intencao/pacote.md`.

## Acceptance criteria
- [ ] (C) Sidarta Veloso decide os quatro pontos do pacote: o nome, a dependência do `@prisma-intent/writing`, o peso do parecer e o peso da cobertura
- [ ] (A) Cena sem intenção não compila (teste de tipo)
- [ ] (A) A cena funcional sem conferência ligada ao critério de sucesso é não cumprida, com o que falta
- [ ] (A) A garantia afirmada sem tentativa recusada é não cumprida, com a garantia que excede
- [ ] (A) História declarada na jornada sem cena, e cena com história fora do registro, não passam; a segunda não compila
- [ ] (A) O personagem cujo papel não cabe na história não passa sem exceção declarada
- [ ] (A) Texto mostrado a quem assiste sem origem não compila
- [ ] (A) A cena persuasiva fica a confirmar até o parecer, e a cena alterada depois do parecer volta a confirmar
- [ ] (A) A cobertura lista, por história, o que fica impossível e não tem cena nem dispensa
- [ ] (A) A suíte de contrato roda sobre um mundo fictício, sem domínio de consumidor
- [ ] (A) O pacote entra no alias `prisma-intent` e no grupo de versão; `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` e `pnpm verificar:carga` saem com código 0
- [ ] (C) Sidarta Veloso aprova os nomes dos tipos

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [ ] Desenho dos tipos, com as cenas do consumidor traduzidas para um mundo fictício
- [ ] Tipos e testes de tipo
- [ ] Conferência mecânica e cobertura
- [ ] Parecer, com a procedência e a perda de validade
- [ ] Suíte de contrato, README, changeset e reserva do nome no npm

## Notes
- O pacote está em rascunho: esta task não começa antes de Sidarta Veloso aprová-lo.
- O caso de prova são doze jornadas de um consumidor, com 75 cenas, analisadas à mão em 14/12/2026: 19 não cumpriam o que prometiam, e a maior parte a conferência mecânica pegaria.
