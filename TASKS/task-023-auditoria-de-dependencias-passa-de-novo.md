# 🧩 Task 023 — Auditoria de dependências passa de novo

- Status: in-progress
- Type: fix
- Assignee: sidartaveloso

## Description
A verificação pnpm audit --audit-level high reprova a staging: cross-spawn e ws, dependências transitivas de ferramenta de desenvolvimento, têm falhas altas e uma crítica. Leva as duas às versões corrigidas pelo lockfile, sem mudar o que os pacotes publicam.

## Acceptance criteria
- [ ] (A) `pnpm audit --audit-level high` sai com código 0
- [ ] (A) Nenhum `package.json` de pacote publicado muda: a correção fica no lockfile e na configuração do workspace
- [ ] (A) `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` saem com código 0

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [ ] Levar `cross-spawn` e `ws` às versões corrigidas
- [ ] Rodar a auditoria e os gates

## Notes
As falhas moderadas e baixas (`hono`, `@hono/node-server`, `fast-uri`, `ip-address`) vêm pelo mesmo caminho e não reprovam a verificação, que corta em `high`.
