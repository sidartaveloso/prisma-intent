# 🧩 Task 026 — Especialização use-cases: o vocabulário dos casos de uso

- Status: pending
- Type: feat
- Assignee: sidartaveloso

## Description
Cria o @prisma-intent/use-cases: a definição única dos termos com que se especifica um sistema por casos de uso (ator, história, caso de uso, cenário, agente, superfície, estação e etapa), para os consumidores importarem no lugar de cada um definir os seus.

Hoje esses termos estão definidos em mais de um lugar, cada consumidor com a sua lista: num registro de
padrão de arquitetura, em constantes tipadas de uma linha de produção e em glossários escritos à mão.
Esta especialização passa a ser a definição única, no formato que as outras já usam (`definirVocabulario`
do core: a chave vira o id, com nome e descrição).

Os termos valem para qualquer sistema especificado por casos de uso. Quais são os atores e as histórias
de um sistema concreto é instância, e fica com quem usa. A migração de cada consumidor é task dele.

O nome `use-cases` é decisão de Sidarta Veloso em 22/12/2026: tem uma leitura só, diferente de um nome
genérico de construção.

## Acceptance criteria
- [ ] (A) Cada termo tem nome, descrição e, quando houver, o que não confundir com ele
- [ ] (A) Termo citado na descrição de outro existe no vocabulário (teste)
- [ ] (A) O core não ganha termo desta especialização, e ela não depende de outra
- [ ] (A) Os exemplos e os testes usam um mundo fictício, sem domínio de consumidor
- [ ] (A) O pacote entra no alias `prisma-intent` e no grupo de versão; `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` e `pnpm verificar:carga` saem com código 0
- [ ] (C) Sidarta Veloso aprova a lista de termos e as descrições

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [ ] Levantar os termos e as definições que os consumidores já usam, e onde divergem
- [ ] O vocabulário: ator, história, caso de uso, cenário, agente, superfície, estação e etapa
- [ ] Tipos e testes, com um mundo fictício
- [ ] README, changeset, subcaminho no alias e reserva do nome no npm

## Notes
A confirmar por Sidarta Veloso:

- A lista de termos: se entram também fluxo, personagem, elenco e jornada, e a relação com o
  `@prisma-intent/journey` da task-024, que já fala em cena, personagem e história.
- Se as estações e as etapas entram com os ids e os significados que os consumidores já usam, ou só
  como termos.
- Se o vocabulário sai em português e inglês, como os rótulos que as páginas mostram.
