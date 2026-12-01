# 🧩 Task 017 — Personagens tipados no mundo ficcional, sobre o Consumidor do core, com traços e aparência opcionais

- Status: pending
- Type: feat
- Assignee: sidartaveloso

## Description
Decisão de Sidarta Veloso em 01/12/2026. Primeiro ele pediu um elenco de exemplo tipado, que cada sistema veste com o seu tema: o "José da Silva" dos casos de uso. Depois, a preocupação foi a duplicação: "existe já um pacote que tem os atores [...] semanticamente eles são o mesmo". O PRISMA Intent já tem o `Consumidor` no core (o perfil e as intenções, humano ou agente) e o `MundoFiccional` no educate, em que os `personagens` são hoje só uma lista de nomes (`readonly Redacao[]`).

Por isso esta task **não cria pacote novo**. Ela tipa os personagens no `MundoFiccional` do educate, sobre o `Consumidor` do core, com traços e aparência **opcionais**.

O pacote próprio de elenco, com traços e aparência compartilhados entre projetos, fica para quando um segundo projeto precisar deles. O candidato é um consumidor de histórias ilustradas, em que a aparência vira o desenho do personagem.

**Não implementar agora:** a task fica registrada para quando for priorizada.

## Leia antes
- `packages/core/src/consumidor.ts` e o `AGENTS.md` da raiz (fronteiras: o core não conhece especialização; tudo pode ser exposto).
- `packages/educate/src/tema.ts` (`MundoFiccional`) e `packages/educate/src/publico.ts` (`PerfilDeAprendiz`, o padrão de especializar o core).

## Scope
- **`personagens` deixa de ser lista de nomes:** passa a ser uma lista de personagens tipados. Cada um tem o nome, o papel no mundo e, quando fizer sentido, o `Consumidor` do core (perfil e intenções prováveis).
- **Traços opcionais:** aparelho, letramento digital, paciência, acessibilidade, idioma e fuso.
- **Aparência opcional:** o que um desenhista precisa para ilustrar o personagem. O pacote descreve, e o consumidor desenha.
- **Compatibilidade:** um mundo que hoje lista só nomes continua válido, ou ganha uma migração simples, sem quebrar quem já usa o educate.
- **Os exemplos e os testes usam personagens fictícios.**

## Out of scope
- O pacote novo de elenco: fica para quando um segundo projeto precisar de traços e aparência compartilhados.
- Levar personagem ou traço para o core. O core continua sem conhecer especialização, e só o `Consumidor` é reaproveitado.
- Nomes de pessoas, empresas ou projetos reais.

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [ ] Pacote OpenTask registrado em `.opentask/pacotes/`
- [ ] Personagem tipado no `MundoFiccional`, sobre o `Consumidor`
- [ ] Traços e aparência opcionais
- [ ] Compatibilidade com o mundo que lista só nomes
- [ ] Testes, prova de tipo e changeset

## Acceptance criteria

- [ ] (A) Um mundo com personagens tipados e um com só nomes passam no typecheck (ou o segundo tem migração documentada)
- [ ] (A) O core segue sem conhecer especialização (teste de dependências)
- [ ] (A) Nenhum nome de cliente, produto ou projeto de terceiro; exemplos fictícios
- [ ] (A) `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` saem com código 0
- [ ] (C) Sidarta Veloso aprova a forma do personagem

## Notes
Pacote: a registrar no início da task.

- Criada com `taskin new` em 01/12/2026. Reescrita no mesmo dia, a pedido de Sidarta Veloso, para não duplicar o `Consumidor` com um pacote novo.
