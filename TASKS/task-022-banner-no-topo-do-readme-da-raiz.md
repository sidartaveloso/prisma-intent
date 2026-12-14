# 🧩 Task 022 — Banner no topo do README da raiz

- Status: in-progress
- Type: docs
- Assignee: sidartaveloso

## Description
O README da raiz abre sem imagem. Os outros repositórios de Sidarta abrem com um banner em `docs/banner.png`, referenciado por caminho relativo. Cria o banner do PRISMA Intent e o põe no topo do README (pacote 2026-000001, que prepara o repositório para ser aberto).

## Acceptance criteria
- [ ] (A) `docs/banner.png` existe: PNG de 1280 × 420 px, com canal alfa e os cantos arredondados transparentes (teste)
- [ ] (A) O README da raiz abre com o banner, por caminho relativo (teste)
- [ ] (A) O banner tem fonte versionada (`docs/banner.svg`) e um comando que gera o PNG a partir dela
- [ ] (A) O banner não traz nome, marca ou logotipo de terceiro; o texto é o nome do produto, a frase do README e os seis verbos
- [ ] (A) `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` saem com código 0
- [ ] (C) Sidarta Veloso aprova o desenho do banner

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [ ] Desenhar o banner (`docs/banner.svg`) e gerar o PNG
- [ ] Pôr o banner no topo do README
- [ ] Teste do banner e do README

## Notes
