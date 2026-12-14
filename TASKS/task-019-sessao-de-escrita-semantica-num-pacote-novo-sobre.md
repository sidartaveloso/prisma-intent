# 🧩 Task 019 — Sessão de escrita semântica num pacote novo, sobre o registro de tipos

- Status: in-review
- Type: feat
- Assignee: sidartaveloso

## Description
Passo 3 do pacote 2026-000004: o pacote `@prisma-intent/writing` (nome a aprovar). Ele junta o modelo do documento (as partes, com a intenção de cada uma, declaradas no modelo ou no texto), a sessão de escrita (texto, tags por faixa, objetos declarados com ficha, sugestões, recusas, dúvidas, desfazer), a conferência de cada parte e o contexto de intenção no cursor. Reconhecedor, avaliador e gerador entram como parâmetro; o pacote não chama modelo de linguagem.

Depende das tasks 020 (intenção da parte no core) e 021 (diretiva de bloco no tags).

Pacote: `.opentask/pacotes/2026-000004-escrita-por-intencao/pacote.md`.

## Acceptance criteria
- [x] (A) O pacote depende só de `@prisma-intent/core` e `@prisma-intent/tags` (teste) — `packages/writing/test/dependencias.test.ts`: o manifesto, todo `import` do `src/` e o sentido da dependência (nem o core nem o tags dependem dele)
- [x] (A) As partes podem vir do modelo, do texto ou dos dois; parte exigida pelo modelo e ausente do texto aparece na conferência como não cumprida — `declarada: "no_modelo"` ou `"no_texto"` em cada parte; a que o modelo declara e o texto não tem sai na conferência com o descumprimento `ausente` (caso "as partes vêm do modelo e do texto" do contrato)
- [x] (A) Parte dentro de parte: o contexto no cursor leva a pilha inteira, da mais ampla à mais interna, e a conferência de cada parte olha só a promessa dela — três capítulos aninhados no contrato: cada um cumpre ou não pela própria promessa, e o vedado da parte de fora vale nas de dentro; `contextoEm` devolve a `pilha`
- [x] (A) Intenção funcional é conferida contra as tags do texto, sem avaliador; intenção persuasiva fica a confirmar até o parecer de um avaliador, guardado com a procedência — `conferir()`; o parecer entra por `registrarParecer`, com a `Procedencia` do core e o texto avaliado, e deixa de valer se o texto da parte muda
- [x] (A) Cada operação da sessão devolve o resultado discriminado, e a recusa tem teste: faixa inválida, tag sobreposta, objeto com outro tipo, sugestão já recusada, dúvida inexistente — `ResultadoDaOperacao` (`feito` com a sessão seguinte, ou `recusado` com a `FalhaDaSessao`); um caso do contrato para cada recusa pedida, e para as outras falhas
- [x] (A) A ficha do objeto sai das tags que o citam; a primeira citação de cada atributo vale — `objetos()`: a ficha junta os atributos das tags que citam o id, só nos tipos com `declaracao: "exigida"`
- [x] (A) Sugestão recusada não volta na mesma faixa — `sugestao_ja_recusada`, pelo tipo e pela faixa; a recusa acompanha a faixa quando o texto muda
- [x] (A) Desfazer e refazer voltam ao estado anterior e ao seguinte — o histórico guarda o estado inteiro; a operação recusada não entra nele, e uma operação nova apaga o refazer
- [x] (A) O contexto no cursor é um objeto tipado: a pilha de partes, os objetos declarados e o que a parte atual ainda não cumpriu — `ContextoNoCursor`: `pilha`, `objetos`, `falta` e `vedado`
- [x] (A) Ida e volta com o `@prisma-intent/tags` sem perda — `abrirSessao(modelo, sessao.marcacao())` devolve o mesmo texto, as mesmas tags e as mesmas partes: caso do contrato e `test/operacoes.test.ts`, com 400 sequências sorteadas de 40 operações, reabrindo depois de cada uma
- [x] (A) Suíte de contrato exportada, rodada contra a implementação do próprio pacote — `casosDoContrato(fabrica)`, 20 casos sem biblioteca de teste; `test/contrato.test.ts` os roda contra `fabricaDeSessao` e confere que acusam uma implementação quebrada
- [x] (C) Sidarta Veloso aprova o nome do pacote e os nomes dos dois modos — aprovados em 13/12/2026: `@prisma-intent/writing`, "intenção declarada no modelo" (`no_modelo`) e "intenção declarada no texto" (`no_texto`)
- [x] (A) Exemplos e testes com dados fictícios, sem domínio de consumidor — um livro com prefácio, dedicatória e capítulos
- [x] (A) `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` saem com código 0

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [x] Tipos e contrato (`.types.ts`, suíte de contrato)
- [x] Modelo do documento e conferência
- [x] Sessão de escrita
- [x] Contexto no cursor e portas
- [x] Changeset e README

## Notes
Pacote `@prisma-intent/writing`, em `packages/writing`, fora do alias `prisma-intent` (depende do tags, que depende do micromark). O `pnpm verificar:carga` o empacota e carrega. A reserva do nome no npm (`pnpm reservar:npm`, com o 2FA de Sidarta) fica para antes da primeira publicação.

Aprovados por Sidarta Veloso em 13/12/2026 (critério C): o nome do pacote, `@prisma-intent/writing`, e os nomes dos dois modos, "intenção declarada no modelo" e "intenção declarada no texto", que no código são `declarada: "no_modelo"` e `declarada: "no_texto"`.

Nomes exportados. Funções e constantes: `definirModelo`, `criarSessao`, `abrirSessao`, `fabricaDeSessao`, `ATRIBUTOS_DA_INTENCAO`, `parteDosAtributos`, `atributosDaParte`, `sugerirCom`, `avaliarCom`, `gerarCom` e `casosDoContrato`. Tipos: `ModeloDoDocumento`, `ParteDoModelo`, `SessaoDeEscrita`, `FabricaDeSessao`, `EstadoDaSessao`, `Faixa`, `ChaveDaParte`, `TagNaFaixa`, `ParteNaFaixa`, `DeclaracaoDaParte`, `ParteAEnvolver`, `Sugestao`, `SugestaoRecusada`, `Duvida`, `AlvoDaDuvida`, `Parecer`, `ParecerRegistrado`, `ObjetoDeclarado`, `ResultadoDaOperacao`, `FalhaDaSessao`, `ResultadoDaAbertura`, `FalhaDeAbertura`, `FalhaDaIntencao`, `IntencaoNosAtributos`, `AtributoDaIntencao`, `ConferenciaDaParte`, `DescumprimentoDaParte`, `Prontidao`, `ContextoNoCursor`, `ParteNaPilha`, `Reconhecedor`, `Achado`, `Avaliador`, `PedidoDeParecer`, `Gerador` e `CasoDoContrato`.

Pontos a decidir do pacote 2026-000004, como ficaram:

- O desfazer guarda o estado inteiro (a proposta).
- Os atributos da intenção no texto: `natureza`, `motivacao`, `acao`, `sentimento`, `proposito`, `criterio`, `promete`, `veda` e `precondicao`. `promete` e `veda` são listas separadas por espaço, de `tipo` ou `tipo.atributo`. Os cinco primeiros nomes são os aprovados na task-021; os outros quatro são novos.

Escolhas da implementação, aprovadas por Sidarta Veloso em 13/12/2026, com os nomes exportados e os atributos da intenção no texto:

1. A sessão é um valor: a operação devolve a sessão seguinte e não altera a anterior. O contrato é a interface `SessaoDeEscrita`, com métodos.
2. O estado guarda o texto corrido e as faixas (tags numa lista, partes em árvore). No texto corrido não há quebra de linha entre o texto e a parte; a borda é a faixa da parte.
3. A tag sem rótulo é recusada ao abrir (`tag_sem_texto`): na sessão a tag marca texto. É o que deixa a ida e a volta sem perda com as faixas.
4. Objeto é o que as tags de um tipo com `declaracao: "exigida"` citam: declara-se na primeira citação, e o id é de um tipo só. No tipo com `declaracao: "dispensada"` o mesmo id pode aparecer em tipos diferentes.
5. A ficha junta os atributos das tags, que no core são da citação; o rótulo não entra nela.
6. Toda parte do modelo é exigida no texto. O modelo é uma lista: não diz qual parte fica dentro de qual; o aninhamento vem do texto.
7. A parte do modelo que traz a intenção também no texto é recusada, como a parte que não está no modelo e não traz intenção.
8. O prometido e o vedado são conferidos também na parte persuasiva; o parecer só é consultado quando não há descumprimento.
9. O parecer vale para o texto que avaliou; se o texto da parte muda, ela volta a `a_confirmar`.
10. A procedência do parecer é a `Procedencia` do core (`arquivo`, `trecho`), que foi pensada para um arquivo do repositório.
11. A pré-condição (`fatoExterno`) vai no contexto e não é conferida.
12. Escrever: a troca que pega uma parte pela metade é recusada, e a que pega uma tag pela metade a desfaz. No ponto em que duas partes se encostam, o que se insere é da primeira, e o cursor ali está nela.
13. A sugestão recusada vale pelo tipo e pela faixa; quem escreve ainda pode marcar a faixa à mão.
14. A dúvida de uma faixa que o texto desfaz passa a ser do documento.
15. A suíte de contrato não depende de biblioteca de teste: cada caso lança `Error`. O modelo fictício dela é interno.
16. As portas podem ser assíncronas; `gerarCom` devolve a proposta e não escreve.
