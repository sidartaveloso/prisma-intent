# @prisma-intent/tags

**PRISMA Intent — marcação semântica no texto.** Lê e escreve as tags do [core](../core/README.md) como
diretivas de texto do CommonMark, conferidas contra o registro de tipos:

```text
Assina :parte[a locadora]{#locadora artigo="definido" atributo="nome"} até :termo_do_acordo[30 dias]{#prazo}.
```

E lê e escreve as **partes** do documento como diretivas de bloco, que envolvem texto e aceitam outra dentro:

```text
::::livro{#livro}
:::prefacio{#prefacio natureza="funcional" proposito="Dizer quem escreveu." acao="Localizar a autora." criterio="A autora está marcada."}
Escrito por :pessoa[Ana Lima]{#ana_lima papel="autora"}.
:::
::::
```

A tag diz o que um trecho é; a parte diz onde um pedaço do documento começa, onde termina e, nos atributos,
o que promete (pacote OpenTask 2026-000004, task-021).

O core define a forma (`Tag` com atributos, `Trecho`, `TipoDeElemento` com os atributos declarados,
`registrarTipos`) e não tem dependências. A leitura e a escrita moram aqui porque dependem das bibliotecas
do micromark, que mantêm a sintaxe, o escape e a escrita de volta. A decisão, com o trade-off e a medição,
está no pacote OpenTask 2026-000003 (task-016).

## Uso

```ts
import { registrarTipos } from "@prisma-intent/core";
import { escreverMarcacao, lerMarcacao } from "@prisma-intent/tags";

const tipos = registrarTipos({
	clausula: {
		nome: "Cláusula",
		descricao: "Outra cláusula do mesmo acordo.",
		formaDoId: "^[a-z0-9_]+$",
		declaracao: "exigida",
		atributos: {
			mostrar: {
				descricao: "Como a cláusula citada aparece.",
				valores: "enumerados",
				aceitos: ["numero", "numero_e_titulo"],
				presenca: "obrigatoria",
			},
		},
	},
});

const lido = lerMarcacao("Ver :clausula[a cláusula 4]{#c4 mostrar=numero}.", tipos);
if (lido.resultado === "lido") {
	lido.trechos;
	// ["Ver ", { tipo: "clausula", id: "c4", atributos: { mostrar: "numero" }, rotulo: "a cláusula 4" }, "."]
	escreverMarcacao(lido.trechos);
	// 'Ver :clausula[a cláusula 4]{#c4 mostrar="numero"}.'
} else {
	lido.falhas; // [{ falha: "tipo_nao_registrado", tipo, intervalo }, ...]
}
```

### `lerMarcacao(texto, catalogo, partes?)`

Devolve um `ResultadoDaLeitura`:

- `{ resultado: "lido", trechos, pedacos, conteudo, partes }`: os trechos (texto ou
  `{ tipo, id, atributos, rotulo }`) e os mesmos trechos com o `intervalo` do texto de onde vieram (linha,
  coluna e deslocamento do início e do fim). Os trechos nunca têm texto vazio nem dois textos seguidos, e o
  texto corrido (cada tag pelo rótulo) reproduz o original. `conteudo` e `partes` são das
  [partes](#partes-do-documento); sem elas, `conteudo` é igual a `trechos` e `partes` é vazio.
- `{ resultado: "recusado", falhas }`: todas as falhas de todas as tags e partes, na ordem do texto, cada
  uma com o `intervalo`.

| Falha | Quando |
| --- | --- |
| `tipo_nao_registrado` | o catálogo não tem o tipo |
| `id_ausente` | a tag não tem `#id` (ou `id=`), ou ele é vazio |
| `atributo_nao_declarado` | o tipo não declara o atributo (`.classe` vira o atributo `class`) |
| `valor_fora_dos_aceitos` | o atributo é enumerado e o valor não está na lista |
| `atributo_obrigatorio_ausente` | falta atributo obrigatório; `exigido` diz se é sempre ou por causa de outros presentes |
| `tag_sem_fechamento` | o rótulo (`[`) ou os atributos (`{`) abriram e não fecharam |
| `tag_no_rotulo` | há uma tag dentro do rótulo de outra |
| `parte_sem_fechamento` | a parte abriu e o texto acabou, ou a parte de fora fechou, sem a cerca dela |
| `rotulo_na_parte` | a parte tem rótulo (`:::tipo[rótulo]`); o que ela envolve vai entre as cercas |
| `abertura_malformada` | a linha começa com `:::` e um nome e não abre parte: atributos sem fechar ou texto depois deles |

As seis primeiras valem também para a parte, conferida contra o registro de partes; as três últimas só
aparecem quando a leitura recebe esse registro.

A leitura só reconhece diretivas de texto e, com o registro de partes, de bloco. Tudo o mais do Markdown está desligado: `*`, `#`, listas, citações,
código e quatro espaços de recuo são texto. Ficam o escape (`\:`) e a referência (`&#x20;`).

O que **não** é tag e fica como texto: `palavra:palavra` sem rótulo nem atributos, como `10:30`, `3:1` ou
`e-mail:fulano` (toda tag tem `#id`); `::nome` no começo da linha; e `:::nome` no começo da linha, quando a
leitura não recebe o registro de partes. Para escrever literalmente algo que seria lido como tag ou como
parte, escape os dois-pontos: `\:parte[a]{#a}`, `\:::prefacio`.

### `escreverMarcacao(conteudo)`

Recebe os trechos, ou o `conteudo` com as partes. Escreve a forma canônica: o id em `#id`, os outros
atributos em ordem alfabética, cada valor entre aspas, e o escape do CommonMark onde o texto livre seria lido
como marcação ou perderia espaço. A linha vazia no texto separa parágrafos.
`lerMarcacao(escreverMarcacao(trechos), catalogo)` devolve os mesmos trechos, quando eles têm a forma que a
leitura produz e as tags passam no catálogo (teste com 3000 trechos aleatórios).

Recusa com `RangeError` a tag que não tem escrita como diretiva: tipo que não é nome de diretiva, id vazio,
atributo `id` ou `class`, nome que não é de atributo, e id ou valor com linha vazia. Para a parte a recusa é
a mesma, menos a da linha vazia: na cerca, a quebra de linha do valor sai como referência (`&#xA;`).

## Partes do documento

Os tipos das partes vêm de um registro próprio, com a mesma forma do registro de tipos do core
(`registrarTipos`), passado como terceiro argumento da leitura. Tipo de tag não abre parte, e tipo de parte
não marca trecho. Sem esse registro, `:::tipo` é texto, como sempre foi.

```ts
import { registrarTipos } from "@prisma-intent/core";
import { escreverMarcacao, lerMarcacao } from "@prisma-intent/tags";

const tipos = registrarTipos({
	pessoa: {
		nome: "Pessoa",
		descricao: "Quem escreveu ou é citado no livro.",
		formaDoId: "^[a-z_]+$",
		declaracao: "exigida",
		atributos: {},
	},
});

const partes = registrarTipos({
	livro: {
		nome: "Livro",
		descricao: "O livro inteiro.",
		formaDoId: "^[a-z_]+$",
		declaracao: "exigida",
		atributos: {},
	},
	prefacio: {
		nome: "Prefácio",
		descricao: "Quem escreveu, quando e por quê.",
		formaDoId: "^[a-z_]+$",
		declaracao: "dispensada",
		atributos: {
			natureza: {
				descricao: "Se a parte existe para provocar algo ou para servir a algo.",
				valores: "enumerados",
				aceitos: ["persuasiva", "funcional"],
				presenca: "opcional",
			},
			proposito: { descricao: "Para que a parte serve a quem lê.", valores: "livres", presenca: "opcional" },
		},
	},
});

const texto = `Nota da edição.

::::livro{#livro}
:::prefacio{#prefacio natureza=funcional proposito="Dizer quem escreveu."}
Escrito por :pessoa[Ana Lima]{#ana_lima}.
:::
::::`;

const lido = lerMarcacao(texto, tipos, partes);
if (lido.resultado === "lido") {
	lido.conteudo;
	// ["Nota da edição.",
	//  { tipo: "livro", id: "livro", atributos: {}, conteudo: [
	//    { tipo: "prefacio", id: "prefacio", atributos: { natureza: "funcional", proposito: "Dizer quem escreveu." },
	//      conteudo: ["Escrito por ", { tipo: "pessoa", id: "ana_lima", atributos: {}, rotulo: "Ana Lima" }, "."] }] }]
	lido.partes[0]?.partes[0];
	// { parte: { tipo: "prefacio", id: "prefacio", atributos: { ... } },
	//   intervalo, interior, pedacos: { inicio: 1, fim: 4 }, partes: [] }
	escreverMarcacao(lido.conteudo); // o mesmo texto, na forma canônica
}
```

**A sintaxe.** A linha `:::tipo{#id atributo="valor"}` abre a parte e a linha `:::` a fecha. Toda parte tem
`#id`, como toda tag. A parte de fora leva mais dois-pontos que as de dentro: a cerca que fecha vale para a
parte aberta com tantos dois-pontos quanto ela, ou menos. A cerca pode ter recuo. As cercas e o branco
encostado nelas (espaço, tabulação, quebra de linha), de um lado e do outro, são marcação e não texto: entre
o texto e a parte fica a borda dela, e nenhuma quebra de linha.

**O que a leitura devolve.**

- `conteudo`: os trechos e as partes, na ordem; cada parte é `{ tipo, id, atributos, conteudo }`, e o
  `conteudo` dela aceita outras partes (`ParteNoTexto`, que está para a parte como `TagNoTexto` para a tag).
  É o que `escreverMarcacao` recebe.
- `partes`: as partes de fora, na ordem do texto, cada uma (`ParteLida`) com a `parte` (tipo, id e
  atributos), o `intervalo` (da cerca que abre ao fim da que fecha), o `interior` (as linhas entre as
  cercas), os `pedacos` que envolve (de `inicio` até antes de `fim`, em `pedacos` e em `trechos`) e as
  `partes` diretamente dentro dela.
- `trechos` e `pedacos`: o texto e as tags do documento inteiro, na ordem, sem as partes. Dois textos ficam
  seguidos só onde há a borda de uma parte entre eles.

**A forma canônica.** Cada cerca na sua linha, sem recuo; uma linha vazia entre a parte e o que vem antes e
depois dela, a não ser entre a cerca de uma parte e a da parte que ela envolve; a cerca de fora com um
dois-pontos a mais que a maior das de dentro; os atributos como nas tags. O texto que seria lido como cerca
sai escapado (`::\:`), e o branco na borda do texto sai como referência (`&#x20;`, `&#xA;`).
`lerMarcacao(escreverMarcacao(conteudo), catalogo, partes)` devolve o mesmo conteúdo, e escrever o que se
leu devolve o mesmo texto (teste com 3000 conteúdos aleatórios, com partes aninhadas).

**A intenção da parte.** O que a parte promete vai nos atributos, que são atributos comuns do registro de
partes: quem registra o tipo declara os que aceita. Para a `IntencaoDaParte` do core, os nomes são
`natureza` (`persuasiva` ou `funcional`), `sentimento`, `acao`, `proposito` e `criterio` (o
`criterioDeSucesso`). O registro confere o nome, o valor enumerado e a presença; que a persuasiva não tenha
critério e a funcional tenha é conferido por quem monta a `IntencaoDaParte` a partir dos atributos.

## Desempenho

A leitura e a escrita custam de 40 a 60 vezes uma expressão regular própria, de forma linear: cerca de
0,5 ms por KB, com uma tag a cada 70 caracteres. Com partes, o mesmo texto custa cerca de 1,2 vez o texto
sem elas, também de forma linear. Os números estão em
[`medicao/resultados.md`](medicao/resultados.md), e `pnpm --filter @prisma-intent/tags medir` mede de novo.

## Comandos

```bash
pnpm --filter @prisma-intent/tags typecheck
pnpm --filter @prisma-intent/tags test       # ida e volta, falhas e dependências
pnpm --filter @prisma-intent/tags medir      # --gravar atualiza medicao/resultados.md
```

## Para quem mantém

- As bibliotecas têm três defeitos contornados aqui, cada um com teste: as diretivas de folha e de bloco não
  se desligam pelo `disable` (a de texto é registrada sempre; a de bloco, só com o registro de partes; a de
  folha, nunca); o `mdast-util-to-markdown` pula o escape de `:` antes
  de nome quando escapa o caractere anterior (`_:isto`); e o micromark aceita tabulação como nome de diretiva.
- O texto livre sai da fonte, decodificado por `micromark-util-decode-string`, e não do valor da árvore: o
  CommonMark corta o recuo das linhas de continuação e transforma dois espaços no fim da linha em quebra.
- A biblioteca fecha sozinha, no fim do texto, a parte que ficou aberta, e lê como parágrafo a abertura
  malformada. A leitura confere a última linha de cada parte contra a cerca que a abriu e procura as linhas
  que começam como abertura e não estão na árvore.
- O pacote fica fora do alias `prisma-intent`, para não levar o micromark a quem só usa o core.
