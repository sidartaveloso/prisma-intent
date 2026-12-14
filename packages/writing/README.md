# @prisma-intent/writing

**PRISMA Intent — escrita por intenção.** O documento declara as partes e o que cada uma promete; a sessão
de escrita marca o texto com as tags do [core](../core/README.md); e a conferência diz, parte por parte, se a
intenção foi cumprida, não foi ou está por confirmar. Um documento só está pronto quando cumpre, de forma
conferível, o que cada parte dele promete (pacote OpenTask 2026-000004).

Depende só do core e do [`@prisma-intent/tags`](../tags/README.md), que lê e escreve o texto marcado. Não tem
interface e não chama modelo de linguagem: o reconhecedor, o avaliador e o gerador entram como parâmetro.

## Uso

```ts
import { registrarTipos } from "@prisma-intent/core";
import { ATRIBUTOS_DA_INTENCAO, abrirSessao, definirModelo } from "@prisma-intent/writing";

const tipos = registrarTipos({
	pessoa: {
		nome: "Pessoa",
		descricao: "Quem escreveu ou é citado no livro.",
		formaDoId: "^[a-z_]+$",
		declaracao: "exigida",
		atributos: {
			papel: {
				descricao: "O que a pessoa fez no livro.",
				valores: "enumerados",
				aceitos: ["autora", "editora"],
				presenca: "opcional",
			},
		},
	},
	data: {
		nome: "Data",
		descricao: "Um dia, um mês ou um ano.",
		formaDoId: "^[0-9-]+$",
		declaracao: "dispensada",
		atributos: {},
	},
});

const tiposDeParte = registrarTipos({
	prefacio: {
		nome: "Prefácio",
		descricao: "Quem escreveu e quando.",
		formaDoId: "^[a-z_]+$",
		declaracao: "exigida",
		atributos: {},
	},
	capitulo: {
		nome: "Capítulo",
		descricao: "Uma divisão do livro, com a intenção declarada no texto.",
		formaDoId: "^[a-z0-9_]+$",
		declaracao: "dispensada",
		atributos: ATRIBUTOS_DA_INTENCAO,
	},
});

const modelo = definirModelo({
	tipos,
	tiposDeParte,
	partes: [
		{
			tipo: "prefacio",
			id: "prefacio",
			parte: {
				motivacao: "Quem abre o livro decide aqui se segue lendo.",
				intencao: {
					natureza: "funcional",
					proposito: "Dizer quem escreveu e quando.",
					acao: "Localizar a autora e a data.",
					criterioDeSucesso: "A autora e a data estão marcadas no texto.",
				},
				informacao: [
					{ alcance: "atributo", tipo: "pessoa", atributo: "papel" },
					{ alcance: "tipo", tipo: "data" },
				],
				informacaoVedada: [],
				precondicao: "dispensada",
			},
		},
	],
	parecer: "aconselha",
});

const aberta = abrirSessao(
	modelo,
	':::prefacio{#prefacio}\nEscrito por :pessoa[Ana Lima]{#ana_lima papel="autora"} em 2020.\n:::',
);
if (aberta.resultado === "aberta") {
	const { sessao } = aberta;
	sessao.conferir();
	// [{ parte: { tipo: "prefacio", id: "prefacio" }, declarada: "no_modelo", impedeAProntidao: true,
	//    resultado: { estado: "nao_cumprida", descumprimentos: [
	//      { descumprimento: "falta", informacao: { alcance: "tipo", tipo: "data" } }] } }]

	const marcada = sessao.marcar({ inicio: 24, fim: 28 }, { tipo: "data", id: "2020", atributos: {} });
	if (marcada.resultado === "feito") {
		marcada.sessao.prontidao(); // { prontidao: "pronto" }
		marcada.sessao.marcacao();
		// ':::prefacio{#prefacio}\nEscrito por :pessoa[Ana Lima]{#ana_lima papel="autora"} em :data[2020]{#2020}.\n:::'
	}
}
```

## O modelo do documento

`definirModelo({ tipos, tiposDeParte, partes, parecer })` é o contrato que o texto tem a cumprir, declarado
por quem constrói a escrita, antes de a pessoa escrever.

- `tipos`: o registro de tipos das tags. `tiposDeParte`: o registro de tipos das partes. São os dois
  registros que o `@prisma-intent/tags` recebe.
- `partes`: as partes com a intenção declarada no modelo, cada uma com o tipo, o id e a
  `ParteDeDocumento` do core. O texto precisa ter cada uma. Prometer ou vedar o que o registro de tipos não
  tem, ou usar um tipo de parte que não está registrado, não compila.
- `parecer`: o que o parecer de uma intenção persuasiva faz com a prontidão, `aconselha` ou `impede`.

As partes vêm de dois modos, que se combinam no mesmo documento:

| Modo | Quem declara | No texto |
| --- | --- | --- |
| **Intenção declarada no modelo** (`declarada: "no_modelo"`) | quem constrói a escrita | `:::prefacio{#prefacio}`: a parte só diz onde começa e termina |
| **Intenção declarada no texto** (`declarada: "no_texto"`) | quem escreve | `:::capitulo{#c1 natureza="funcional" motivacao="…" …}`: a parte traz a intenção nos atributos |

Os atributos da intenção no texto são os de `ATRIBUTOS_DA_INTENCAO`, que o tipo de parte espalha nos
atributos dele:

| Atributo | Na `ParteDeDocumento` | Quando |
| --- | --- | --- |
| `natureza` | `intencao.natureza`: `persuasiva` ou `funcional` | sempre |
| `motivacao` | `motivacao` | sempre |
| `acao` | `intencao.acao` | sempre |
| `sentimento` | `intencao.sentimento` | só na persuasiva |
| `proposito`, `criterio` | `intencao.proposito`, `intencao.criterioDeSucesso` | só na funcional |
| `promete`, `veda` | `informacao`, `informacaoVedada`: tipos, ou `tipo.atributo`, separados por espaço | opcionais |
| `precondicao` | `precondicao: "exigida"`, com o `fatoExterno` | opcional |

`parteDosAtributos(atributos, tipos)` monta a parte do core e `atributosDaParte(parte)` faz o caminho de
volta. A parte que está no modelo e traz a intenção também no texto, a que não está no modelo e não a traz,
e a que traz atributos que não formam uma intenção são recusadas ao abrir.

## A sessão de escrita

`criarSessao(modelo)` começa sem texto; `abrirSessao(modelo, marcado)` lê um texto marcado e devolve
`{ resultado: "aberta", sessao }` ou `{ resultado: "recusada", falhas }`. A sessão é um valor: cada operação
devolve `{ resultado: "feito", sessao }`, com a sessão seguinte, ou `{ resultado: "recusado", falha }`, e a
sessão em que foi chamada segue como estava.

O `estado` tem o `texto` corrido (cada tag pelo rótulo, sem as cercas das partes), as `tags` e as `partes`
por faixa, as `sugestoes`, as `recusadas`, as `duvidas` e os `pareceres`. A faixa vai de `inicio` até antes
de `fim`.

| Operação | O que faz | Recusa |
| --- | --- | --- |
| `escrever(faixa, texto)` | troca o texto da faixa; com a faixa vazia, insere | `faixa_invalida`, `faixa_cruza_parte` |
| `marcar(faixa, tag)` | marca a faixa; o rótulo é o texto dela | `faixa_invalida`, `tag_sobreposta`, `faixa_cruza_parte`, `marcacao_recusada`, `sem_escrita`, `objeto_com_outro_tipo` |
| `desmarcar(faixa)` | tira a tag que está exatamente na faixa | `tag_inexistente` |
| `envolver(faixa, parte)` | abre uma parte em volta da faixa, do modelo ou com a intenção dada ali | `faixa_invalida`, `parte_repetida`, `parte_fora_do_modelo`, `parte_ja_declarada_no_modelo`, `marcacao_recusada`, `sem_escrita`, `faixa_cruza_tag`, `faixa_cruza_parte` |
| `sugerir(faixa, tag)` | propõe a tag, sem marcar | as de `marcar` e `sugestao_ja_recusada` |
| `aceitar(id)`, `recusar(id)` | marca a sugestão, ou a recusa | `sugestao_inexistente` e, ao aceitar, as de `marcar` |
| `duvidar(pergunta, sobre)` | registra uma dúvida, do documento ou de uma faixa | `faixa_invalida` |
| `responder(id, resposta)` | responde uma dúvida aberta | `duvida_inexistente`, `duvida_ja_respondida` |
| `registrarParecer(parecer)` | guarda o parecer de um avaliador, com a procedência | `parte_inexistente`, `parecer_de_parte_funcional` |
| `desfazer()`, `refazer()` | volta ao estado anterior, ou ao seguinte | `nada_a_desfazer`, `nada_a_refazer` |

O que vale em toda sessão:

- **Tags sem sobreposição e sem faixa vazia.** A tag marca texto. Ao abrir, a tag sem rótulo é recusada.
- **O texto muda e as faixas acompanham.** O que se escreve antes de uma tag a desloca; dentro dela, muda o
  tamanho dela; pela metade, a desfaz. A sugestão e a recusa seguem a mesma regra, e a dúvida de uma faixa
  desfeita passa a ser do documento. A parte se alonga com o que se escreve dentro dela; a troca que pega
  uma parte pela metade é recusada. No ponto em que duas partes se encostam, o que se insere é da primeira.
- **Objetos.** O tipo com `declaracao: "exigida"` forma objeto: o id é de um tipo só, e marcá-lo com outro
  é recusado. `objetos()` devolve cada um com a ficha, que sai dos atributos das tags que o citam; de cada
  atributo, vale a primeira citação. No tipo com `declaracao: "dispensada"` o id é o próprio valor, e não
  há objeto.
- **Sugestão recusada não volta.** O mesmo tipo não é sugerido de novo na mesma faixa; quem escreve ainda
  pode marcá-la.
- **Desfazer guarda o estado inteiro** de cada operação que deu certo. A operação recusada não entra no
  histórico, e uma operação nova apaga o que havia para refazer.

## A conferência

`conferir()` devolve uma `ConferenciaDaParte` para cada parte do texto, na ordem, e depois para cada parte
do modelo que o texto não tem. O `resultado` é o `ResultadoDaConferencia` do core: `cumprida`,
`nao_cumprida` (com os descumprimentos) ou `a_confirmar` (com o porquê).

| Descumprimento | Quando |
| --- | --- |
| `falta` | a parte prometeu o dado e o texto dela não tem a tag |
| `excede` | o texto da parte tem a tag de um dado vedado, por ela ou por uma parte que a envolve |
| `ausente` | o modelo declara a parte e o texto não a tem |
| `parecer` | o avaliador concluiu que a intenção persuasiva não se cumpre |

- **Cada parte responde só pela promessa dela**, contra as tags do texto que ela envolve, as das partes de
  dentro incluídas. A parte de fora não responde pela promessa da de dentro, nem o contrário.
- **A vedação desce**: o que a parte de fora não pode revelar, as de dentro também não podem.
- **Intenção funcional**: o prometido e o vedado são conferidos contra as tags, sem avaliador.
- **Intenção persuasiva**: o prometido e o vedado são conferidos do mesmo modo; sem descumprimento, a parte
  fica `a_confirmar` até um parecer. O parecer vale para o texto que avaliou: se o texto da parte muda, ela
  volta a `a_confirmar`.
- **Prontidão**: `prontidao()` devolve `pronto` ou `pendente`, com as conferências que impedem. O que falta,
  o que excede e a parte ausente impedem sempre. A persuasiva sem parecer, ou com parecer contrário, só
  impede se o modelo disser `parecer: "impede"`.

A pré-condição da parte (`fatoExterno`) vai no contexto e não é conferida: o pacote não sabe do que
acontece fora do documento.

## O contexto no cursor

`contextoEm(posicao)` devolve o objeto que um gerador de texto recebe:

- `pilha`: as partes abertas no cursor, da mais ampla à mais interna, cada uma com a `ParteDeDocumento`
  dela. A intenção da parte de dentro soma à da de fora.
- `objetos`: os objetos que o documento já declarou, com a ficha.
- `falta`: o que a parte mais interna prometeu e o texto dela ainda não tem.
- `vedado`: o que não pode ser revelado ali, somado de todas as partes da pilha.

O pacote entrega o objeto; o prompt é de quem consome.

## As portas

| Porta | Recebe | Devolve | Quem a usa |
| --- | --- | --- | --- |
| `Reconhecedor` | o texto | os achados: faixa e tag | `sugerirCom(sessao, reconhecedor)` sugere cada achado e devolve os que a sessão recusou |
| `Avaliador` | a parte, a intenção e o texto dela | o parecer, com a justificativa e a `Procedencia` | `avaliarCom(sessao, avaliador)` pede o parecer das partes a confirmar e o guarda |
| `Gerador` | o contexto no cursor | o texto proposto | `gerarCom(sessao, posicao, gerador)` devolve o contexto e a proposta, sem escrever |

As três podem ser assíncronas.

## A marcação

`sessao.marcacao()` devolve o texto marcado na forma canônica do `@prisma-intent/tags`, e
`abrirSessao(modelo, sessao.marcacao())` devolve o mesmo texto, as mesmas tags e as mesmas partes. As
sugestões, as dúvidas e os pareceres são da sessão e não vão para o texto. No texto corrido não há quebra
de linha entre o texto e a parte: a borda da parte é a faixa dela.

## A suíte de contrato

`SessaoDeEscrita` e `FabricaDeSessao` são o contrato. Quem implementa a sessão de outro jeito prova que se
comporta igual com `casosDoContrato(fabrica)`: cada caso é um nome e uma função que lança `Error` quando o
comportamento difere, sem depender de biblioteca de teste.

```ts
import { test } from "node:test";
import { casosDoContrato } from "@prisma-intent/writing";

for (const caso of casosDoContrato(minhaFabrica)) test(caso.nome, caso.rodar);
```

A implementação deste pacote é `fabricaDeSessao`, e passa pela mesma suíte.

## Comandos

```bash
pnpm --filter @prisma-intent/writing typecheck
pnpm --filter @prisma-intent/writing test   # contrato, intenção, portas, operações sorteadas e dependências
```

## Para quem mantém

- O pacote fica fora do alias `prisma-intent`, como o `tags`, de quem depende.
- A tag e a parte são conferidas contra os registros pelo próprio `@prisma-intent/tags`: a sessão escreve a
  marcação e a lê de volta, em vez de repetir as regras.
- `test/operacoes.test.ts` sorteia sequências de operações e, depois de cada uma, reabre a marcação: é o
  que guarda a conta das faixas.
