# 🧩 Task 018 — Fluxo de git com staging: develop, staging e main

- Status: in-progress
- Type: chore
- Assignee: sidartaveloso

## Description
O repositório ia da develop para a main por PR, sem a staging do fluxo do taskin. Cria a staging a partir da main, escreve o fluxo no README (integrar na develop, promover para a staging com um commit por task, lançar na main por fast-forward) e diz o que fazer com o commit de versão que o changesets grava na main.


## Acceptance criteria
- [x] (A) A `staging` existe no origin, criada a partir da `main` lançada (`c43a1e1`)
- [x] (A) O README diz as três branches, como se escreve em cada uma, que mantenedor não abre PR e que o PR de quem vem de fora vai para a `develop`
- [x] (A) O README diz o que fazer com o commit de versão do changesets: a `staging` avança até a `main` e a `main` é mesclada na `develop`
- [x] (A) `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` saem com código 0
- [ ] (C) Sidarta Veloso confere a proteção das branches no GitHub (rulesets do guia do taskin)

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [x] Criar a `staging` a partir da `main`
- [x] Escrever o fluxo no README
- [ ] Rulesets de `develop`, `staging` e `main` — adiado: configuração do GitHub, com o ok de Sidarta

## Notes
Antes desta task, a develop foi alinhada (13/12/2026): o lançamento de 27/11 voltou da `main`, as tasks 014 e 015 foram integradas e as worktrees e branches já contidas na develop foram removidas.

O guia do taskin (`docs/FLUXO-DE-GIT.md`) diz que não há o que trazer de volta depois de um lançamento; aqui há, porque o changesets grava o commit de versão na `main`.
