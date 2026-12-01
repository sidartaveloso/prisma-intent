# 🧩 Task 017 — Pacote de elenco: arquétipos de pessoa com traços, aparência e dados fictícios, que cada projeto veste com o seu tema

- Status: pending
- Type: feat
- Assignee: sidartaveloso

## Description
Decisão de Sidarta Veloso em 01/12/2026: um elenco de exemplo independente de projeto, tipado, que cada sistema veste com o seu tema. É o "José da Silva" dos casos de uso, com avatar, traços de uso e dados fictícios prontos. Cada projeto estende o arquétipo com o nome do seu tema, o papel no sistema, o porquê e os dados do domínio. Isso facilita a comunicação entre quem desenvolve e quem encomenda o sistema, e reduz o código repetido em testes, fixtures, simulações e histórias do Storybook.

O pacote é especialização do PRISMA Intent e monta sobre o `Consumidor` do core: o perfil e as intenções prováveis, humano ou agente. Os consumidores previstos são:
- os casos de uso escritos pelo método "Contrato antes do código" (`@devix-tecnologia/padroes`);
- as simulações de agentes por papel;
- as histórias ilustradas, em que a aparência do arquétipo vira o desenho do personagem.

## Leia antes
- `packages/core/src/consumidor.ts` e o `AGENTS.md` da raiz (fronteiras, publicação, tudo pode ser exposto).
- `packages/educate/src/publico.ts` e `tema.ts`: como uma especialização estende o core, e o `MundoFiccional.personagens`, que hoje é só uma lista de nomes.
- `estrutura-de-modulos.md` e `typestate-handles.md`, em `@devix-tecnologia/padroes`.

## Scope
- **O pacote novo** (nome a decidir por Sidarta Veloso; a sugestão é `@prisma-intent/elenco`) no padrão de módulos: `.types.ts`, `.ts`, `.test.ts`, `.test-d.ts`, `.fixtures.ts` e `index.ts`. Com `type`, nunca `interface`, e parâmetros nomeados.
- **`Arquetipo`:**
  - id estável e nome de exemplo;
  - o `Consumidor` do core;
  - os traços: aparelho, letramento digital, paciência, acessibilidade, idioma e fuso;
  - a aparência, que dá o avatar;
  - os dados fictícios: e-mail `@example.com`, telefone de faixa reservada, documento que não pertence a ninguém.
- **Os primeiros arquétipos**, como fixtures: o pequeno empresário no celular, a gestora de empresa, o curioso sem cadastro, quem decide, quem cadastra, quem confere, quem testa os limites, quem repete, o fraudador, uma rotina e um agente de IA.
- **`Elenco<TPapel, THistoria>` e `definirElenco({ tema, personagens })`:**
  - o tipo é mapeado por papel, então papel sem personagem não compila;
  - cada personagem veste um arquétipo, com ajustes de traço e os dados do domínio tipados pelo projeto.
- **A prova negativa:** papel sem personagem, personagem sem arquétipo, dado fictício com domínio real.

## Out of scope
- Nomes de pessoas, empresas ou projetos reais, inclusive como exemplo: tudo aqui pode ser exposto.
- O desenho do avatar: o pacote descreve a aparência, e quem desenha é o consumidor.
- A publicação no npm: segue o fluxo do `AGENTS.md` (reservar o nome, changeset, CI).

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [ ] Pacote registrado em `.opentask/pacotes/` e o nome decidido
- [ ] `Arquetipo` e os traços
- [ ] `Elenco` e `definirElenco`, mapeados por papel
- [ ] Os primeiros arquétipos, como fixtures
- [ ] Prova negativa e testes
- [ ] Subcaminho no alias `prisma-intent` e changeset

## Acceptance criteria

- [ ] (A) Papel sem personagem não compila (prova negativa)
- [ ] (A) Todo dado fictício dos arquétipos usa domínio e faixa reservados (teste)
- [ ] (A) O pacote depende só do core
- [ ] (A) Nenhum nome de cliente, produto ou projeto de terceiro
- [ ] (A) `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` saem com código 0
- [ ] (C) Sidarta Veloso aprova o nome do pacote e os arquétipos

## Notes
Pacote: a registrar no início da task.

- Criada com `taskin new` em 01/12/2026, a pedido de Sidarta Veloso.
- O core usa `interface`. Este pacote usa `type`, que é a regra dos projetos de Sidarta Veloso; alinhar o core é outra demanda.
