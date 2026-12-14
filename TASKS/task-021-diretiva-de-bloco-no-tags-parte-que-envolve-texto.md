# 🧩 Task 021 — Diretiva de bloco no tags: parte que envolve texto e aceita outra dentro

- Status: in-review
- Type: feat
- Assignee: sidartaveloso

## Description
Passo 2 do pacote 2026-000004. O `@prisma-intent/tags` lê e escreve hoje só a diretiva de texto (`:tipo[rótulo]{…}`). Para o texto dizer onde uma parte começa, onde termina e o que ela promete, ele passa a ler e escrever também a diretiva de bloco do CommonMark (`:::tipo{…}` até `:::`), que envolve texto e aceita outra dentro.

Pacote: `.opentask/pacotes/2026-000004-escrita-por-intencao/pacote.md`.

## Acceptance criteria
- [x] (A) `lerMarcacao` devolve as partes com o intervalo que cada uma envolve, a ordem e o aninhamento — com o registro de partes no terceiro argumento, o resultado traz `partes` (cada `ParteLida` com `intervalo`, `interior`, os `pedacos` que envolve e as `partes` de dentro, na ordem do texto) e `conteudo` (os trechos e as partes, cada parte com o que envolve); `packages/tags/test/partes.test.ts`
- [x] (A) `lerMarcacao` e `escreverMarcacao` seguem inversas, com partes aninhadas; o texto escrito é a forma canônica — 3000 conteúdos aleatórios com até três níveis de partes: ler o que se escreveu devolve o mesmo conteúdo, e escrever o que se leu devolve o mesmo texto
- [x] (A) A leitura recusa, cada caso com teste: parte de tipo não registrado, atributo não declarado, valor fora dos aceitos e parte aberta sem fechar — `tipo_nao_registrado`, `atributo_nao_declarado` e `valor_fora_dos_aceitos`, as mesmas das tags, e `parte_sem_fechamento`; além delas, `id_ausente`, `atributo_obrigatorio_ausente`, `rotulo_na_parte` e `abertura_malformada`
- [x] (A) O texto só com diretivas de texto é lido e escrito como antes (os testes atuais passam sem mudança) — `catalogo.ts`, `falhas.test.ts`, `ida-e-volta.test.ts` e `dependencias.test.ts` intocados, 21 testes; sem o registro de partes a leitura usa as mesmas opções de antes, e `:::tipo` segue como texto
- [x] (A) A medição de tempo por tamanho é refeita e versionada — `packages/tags/medicao/resultados.md`, com uma segunda tabela para o texto dividido em partes: linear, cerca de 1,2 vez o texto sem partes
- [x] (A) Exemplos e testes com dados fictícios, sem domínio de consumidor — um livro com prefácio, introdução e capítulos (`packages/tags/test/livro.ts`), nos testes, no README e nos comentários
- [x] (A) `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` saem com código 0

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [x] Leitura e escrita da diretiva de bloco
- [x] Falhas e medição
- [x] Changeset e documentação

## Notes
Depende da task-020 só se os atributos da parte forem conferidos contra a intenção do core; a leitura e a escrita podem andar em paralelo.

Nomes novos exportados de `@prisma-intent/tags`: os tipos `Conteudo`, `ParteNoTexto` e `ParteLida`; os campos `conteudo` e `partes` do resultado lido; os campos `parte`, `intervalo`, `interior`, `pedacos` e `partes` de `ParteLida`; e as falhas `parte_sem_fechamento`, `rotulo_na_parte` e `abertura_malformada`. `lerMarcacao` ganhou o terceiro argumento, `partes`, e `ResultadoDaLeitura`, o segundo parâmetro de tipo.

Decisões pedidas pela task:

- **De onde vem o tipo da parte.** De um registro próprio de partes, com a mesma forma do registro de tipos do core (`RegistroDeTipos`, feito com `registrarTipos`), passado como terceiro argumento de `lerMarcacao`. Tipo de tag não abre parte, e tipo de parte não marca trecho. Com um registro só não haveria como dizer que forma cada tipo aceita sem um campo novo em `TipoDeElemento`, e todo texto com `:::tipo` no começo da linha mudaria de leitura. O core não mudou.
- **Como os atributos se ligam a `IntencaoDaParte`.** São atributos comuns do registro de partes, declarados por quem registra o tipo, com os nomes `natureza` (`persuasiva` ou `funcional`), `sentimento`, `acao`, `proposito` e `criterio` (o `criterioDeSucesso`). O registro confere o nome, o valor enumerado e a presença (`obrigatoria_quando` exprime que `acao` é exigida quando há `natureza`). O que depende do valor de `natureza` (a persuasiva sem critério, a funcional com ele) o registro não exprime: fica para quem monta a `IntencaoDaParte` a partir dos atributos, na task-019. O `@prisma-intent/tags` não conhece esses nomes; eles estão no registro dos testes e no README.

Escolhas da implementação, aprovadas por Sidarta Veloso em 13/12/2026, com os nomes acima:

1. Toda parte tem `#id`, como toda tag: é a chave pela qual o modelo do documento (task-019) reconhece a parte.
2. O resultado da leitura guarda as duas visões: `conteudo`, a árvore que a escrita recebe, em que parte mal aninhada não tem como existir; e `trechos` e `pedacos`, a sequência do documento inteiro, com cada `ParteLida` dizendo a faixa de pedaços que envolve.
3. As cercas e o branco encostado nelas (espaço, tabulação, quebra de linha) são marcação. Entre o texto e a parte não fica quebra de linha no trecho; o branco que for do texto volta por referência (`&#xA;`, `&#x20;`). É o que deixa a forma canônica com uma linha vazia em volta de cada parte.
4. As falhas da parte contra o registro reusam as das tags (`tipo_nao_registrado` e as outras), sem campo que diga se a falha é de tag ou de parte: o intervalo aponta a cerca. Mudar isso mexeria na forma das falhas atuais.
5. Parte com rótulo (`:::tipo[rótulo]{…}`) é recusada, e a linha que começa como abertura e não é uma (atributos sem fechar, texto depois deles) é recusada em vez de virar texto.
6. Uma cerca `:::` solta, sem parte aberta, é texto, como `10:30`.
7. `declaracao` do tipo de parte não é lida pelo `@prisma-intent/tags`. Sugestão para a task-019: `exigida` para a parte declarada no modelo, `dispensada` para a declarada no texto.
