# 🧩 Task 021 — Diretiva de bloco no tags: parte que envolve texto e aceita outra dentro

- Status: in-progress
- Type: feat
- Assignee: sidartaveloso

## Description
Passo 2 do pacote 2026-000004. O `@prisma-intent/tags` lê e escreve hoje só a diretiva de texto (`:tipo[rótulo]{…}`). Para o texto dizer onde uma parte começa, onde termina e o que ela promete, ele passa a ler e escrever também a diretiva de bloco do CommonMark (`:::tipo{…}` até `:::`), que envolve texto e aceita outra dentro.

Pacote: `.opentask/pacotes/2026-000004-escrita-por-intencao/pacote.md`.

## Acceptance criteria
- [ ] (A) `lerMarcacao` devolve as partes com o intervalo que cada uma envolve, a ordem e o aninhamento
- [ ] (A) `lerMarcacao` e `escreverMarcacao` seguem inversas, com partes aninhadas; o texto escrito é a forma canônica
- [ ] (A) A leitura recusa, cada caso com teste: parte de tipo não registrado, atributo não declarado, valor fora dos aceitos e parte aberta sem fechar
- [ ] (A) O texto só com diretivas de texto é lido e escrito como antes (os testes atuais passam sem mudança)
- [ ] (A) A medição de tempo por tamanho é refeita e versionada
- [ ] (A) Exemplos e testes com dados fictícios, sem domínio de consumidor
- [ ] (A) `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` saem com código 0

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [ ] Leitura e escrita da diretiva de bloco
- [ ] Falhas e medição
- [ ] Changeset e documentação

## Notes
Depende da task-020 só se os atributos da parte forem conferidos contra a intenção do core; a leitura e a escrita podem andar em paralelo.
