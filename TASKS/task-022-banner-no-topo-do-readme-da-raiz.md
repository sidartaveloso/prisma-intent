# 🧩 Task 022 — Banner no topo do README da raiz

- Status: in-review
- Type: docs
- Assignee: sidartaveloso

## Description
O README da raiz abre sem imagem. Os outros repositórios de Sidarta abrem com um banner em `docs/banner.png`, referenciado por caminho relativo. Cria o banner do PRISMA Intent e o põe no topo do README (pacote 2026-000001, que prepara o repositório para ser aberto).

## Acceptance criteria
- [x] (A) `docs/banner.png` existe: PNG de 1280 × 420 px, com canal alfa e os cantos arredondados transparentes (teste)
- [x] (A) O README da raiz abre com o banner, por caminho relativo (teste)
- [x] (A) O banner tem fonte versionada (`docs/banner.svg`) e um comando que gera o PNG a partir dela
- [x] (A) O banner não traz nome, marca ou logotipo de terceiro; o texto é o nome do produto, a frase do README e as óticas por destinatário
- [x] (A) `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` saem com código 0
- [x] (C) Sidarta Veloso aprova o desenho do banner — aprovado em 13/12/2026, na versão em que o feixe atravessa o prisma triangular e se espalha em leque, um raio por ótica

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [x] Desenhar o banner (`docs/banner.svg`) e gerar o PNG
- [x] Pôr o banner no topo do README
- [x] Teste do banner e do README

## Notes
O desenho segue o material de apresentação do PRISMA que Sidarta mostrou em 13/12/2026: fundo claro, laranja de destaque, texto escuro, cartões de borda fina e passos numerados. O prisma recebe a mesma verdade e a abre em várias óticas, cada uma adequada a um destinatário, pessoa ou agente (correção de Sidarta em 13/12/2026: a primeira versão abria nos seis verbos). Os destinatários do banner são genéricos, sem especialização: quem decide, quem avalia, quem executa, quem aprende, o agente de IA e o buscador. Embaixo, quatro passos: fatos, intenção, ótica e validação.

- `docs/banner.svg` é a fonte, escrita à mão. `pnpm banner` gera o PNG com o `rsvg-convert` (librsvg), que precisa estar instalado, e usa a Helvetica Neue da máquina; noutra fonte o texto muda de largura.
- O teste é `pnpm verificar:banner` (`scripts/verificar-banner.ts`), que roda dentro do `pnpm lint`: a raiz não tem pacote de testes, e o `pnpm test` do turbo só vê os pacotes. Ele confere a primeira linha do README, o caminho relativo, o tamanho, o canal alfa e o canto transparente. Um PNG sem transparência foi posto no lugar para ver a verificação falhar.
- O cartão é opaco e tem borda, para aparecer no tema claro e no escuro do GitHub.
- A página dos pacotes no npm não mostra este banner: ele está só no README da raiz, e cada pacote publica o próprio README.
