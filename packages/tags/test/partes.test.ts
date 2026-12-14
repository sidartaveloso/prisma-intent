/**
 * As partes do documento: a diretiva de bloco (`:::tipo{#id}` até `:::`), que
 * envolve texto e aceita outra dentro. A leitura diz onde cada parte está e o
 * que envolve; a escrita gera a forma canônica; as duas seguem inversas.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Tag } from "@prisma-intent/core";
import {
	type Conteudo,
	escreverMarcacao,
	type FalhaDeMarcacao,
	lerMarcacao,
	type ParteLida,
	type ParteNoTexto,
} from "../src/index.ts";
import { partesDoLivro, tiposDoLivro } from "./livro.ts";

type TagDoLivro = Tag<keyof typeof tiposDoLivro>;
type ParteDoLivro = Tag<keyof typeof partesDoLivro>;
type ConteudoDoLivro = Conteudo<TagDoLivro, ParteDoLivro>;

function lerAceito(texto: string) {
	const lido = lerMarcacao(texto, tiposDoLivro, partesDoLivro);
	assert.equal(lido.resultado, "lido", JSON.stringify(lido));
	if (lido.resultado !== "lido") throw new Error("inalcançável");
	return lido;
}

/** As falhas, sem o intervalo, que tem teste próprio. */
function falhas(texto: string): Omit<FalhaDeMarcacao, "intervalo">[] {
	const lido = lerMarcacao(texto, tiposDoLivro, partesDoLivro);
	assert.equal(lido.resultado, "recusado", JSON.stringify(lido));
	if (lido.resultado !== "recusado") return [];
	return lido.falhas.map(({ intervalo: _, ...falha }) => falha);
}

const ana = {
	tipo: "pessoa",
	id: "ana_lima",
	atributos: { papel: "autora" },
	rotulo: "Ana Lima",
} as const;

/** Um livro escrito à mão: recuo nas cercas e linhas vazias à vontade. */
const LIVRO = `Nota da edição.

::::livro{#livro}
:::prefacio{#prefacio natureza=funcional proposito="Dizer quem escreveu." acao="Localizar a autora." criterio="A autora está marcada."}
Escrito por :pessoa[Ana Lima]{#ana_lima papel=autora}.
:::

  :::introducao{#introducao}

Primeiro.

Segundo.

  :::
::::
Fim.`;

const INTENCAO_DO_PREFACIO = {
	natureza: "funcional",
	proposito: "Dizer quem escreveu.",
	acao: "Localizar a autora.",
	criterio: "A autora está marcada.",
};

test("a leitura devolve o conteúdo: os trechos e as partes, cada parte com o que envolve", () => {
	const lido = lerAceito(LIVRO);
	assert.deepEqual(lido.conteudo, [
		"Nota da edição.",
		{
			tipo: "livro",
			id: "livro",
			atributos: {},
			conteudo: [
				{
					tipo: "prefacio",
					id: "prefacio",
					atributos: INTENCAO_DO_PREFACIO,
					conteudo: ["Escrito por ", ana, "."],
				},
				{
					tipo: "introducao",
					id: "introducao",
					atributos: {},
					conteudo: ["Primeiro.\n\nSegundo."],
				},
			],
		},
		"Fim.",
	]);
	// os trechos seguem na ordem do texto, sem as partes
	assert.deepEqual(lido.trechos, [
		"Nota da edição.",
		"Escrito por ",
		ana,
		".",
		"Primeiro.\n\nSegundo.",
		"Fim.",
	]);
	assert.deepEqual(
		lido.pedacos.map(({ trecho }) => trecho),
		lido.trechos,
	);
});

test("cada parte diz o intervalo, o interior, os pedaços que envolve e as partes de dentro, na ordem", () => {
	const { partes, pedacos } = lerAceito(LIVRO);
	const fatia = ({ inicio, fim }: ParteLida["intervalo"]) =>
		LIVRO.slice(inicio.deslocamento, fim.deslocamento);
	const resumo = (parte: ParteLida): unknown => ({
		parte: parte.parte.id,
		abre: fatia(parte.intervalo).split("\n").at(0)?.slice(0, 16),
		fecha: fatia(parte.intervalo).split("\n").at(-1)?.trim(),
		interior: fatia(parte.interior),
		pedacos: pedacos
			.slice(parte.pedacos.inicio, parte.pedacos.fim)
			.map(({ trecho }) => (typeof trecho === "string" ? trecho : trecho.id)),
		partes: parte.partes.map(resumo),
	});
	assert.deepEqual(partes.map(resumo), [
		{
			parte: "livro",
			abre: "::::livro{#livro",
			fecha: "::::",
			interior: LIVRO.slice(
				LIVRO.indexOf(":::prefacio"),
				LIVRO.lastIndexOf("::::"),
			),
			pedacos: ["Escrito por ", "ana_lima", ".", "Primeiro.\n\nSegundo."],
			partes: [
				{
					parte: "prefacio",
					abre: ":::prefacio{#pre",
					fecha: ":::",
					interior: "Escrito por :pessoa[Ana Lima]{#ana_lima papel=autora}.\n",
					pedacos: ["Escrito por ", "ana_lima", "."],
					partes: [],
				},
				{
					parte: "introducao",
					abre: ":::introducao{#i",
					fecha: ":::",
					interior: "\nPrimeiro.\n\nSegundo.\n\n",
					pedacos: ["Primeiro.\n\nSegundo."],
					partes: [],
				},
			],
		},
	]);
	assert.deepEqual(partes[0]?.partes[0]?.parte, {
		tipo: "prefacio",
		id: "prefacio",
		atributos: INTENCAO_DO_PREFACIO,
	});
	assert.deepEqual(partes[0]?.intervalo.inicio, {
		linha: 3,
		coluna: 1,
		deslocamento: 17,
	});
	// a cerca recuada: o intervalo começa nos dois-pontos
	assert.deepEqual(partes[0]?.partes[1]?.intervalo.inicio.coluna, 3);
});

test("escreverMarcacao gera a forma canônica das partes, e a leitura a devolve igual", () => {
	const { conteudo } = lerAceito(LIVRO);
	const canonico = `Nota da edição.

::::livro{#livro}
:::prefacio{#prefacio acao="Localizar a autora." criterio="A autora está marcada." natureza="funcional" proposito="Dizer quem escreveu."}
Escrito por :pessoa[Ana Lima]{#ana_lima papel="autora"}.
:::

:::introducao{#introducao}
Primeiro.

Segundo.
:::
::::

Fim.`;
	assert.equal(escreverMarcacao(conteudo), canonico);
	assert.deepEqual(lerAceito(canonico).conteudo, conteudo);
	assert.equal(escreverMarcacao(lerAceito(canonico).conteudo), canonico);
});

test("a cerca de fora leva um dois-pontos a mais que a maior das de dentro", () => {
	const parte = (
		tipo: ParteDoLivro["tipo"],
		id: string,
		conteudo: ConteudoDoLivro[],
	): ParteNoTexto<ParteDoLivro, TagDoLivro> => ({
		tipo,
		id,
		atributos: {},
		conteudo,
	});
	const conteudo = [
		parte("livro", "livro", [
			parte("capitulo", "c1", [parte("capitulo", "c1_1", [])]),
			parte("capitulo", "c2", ["Texto."]),
		]),
	];
	const escrito = escreverMarcacao(conteudo);
	assert.equal(
		escrito,
		":::::livro{#livro}\n::::capitulo{#c1}\n:::capitulo{#c1_1}\n:::\n::::\n\n:::capitulo{#c2}\nTexto.\n:::\n:::::",
	);
	assert.deepEqual(lerAceito(escrito).conteudo, conteudo);
});

test("as cercas e o branco encostado nelas são marcação; o branco do texto volta por referência", () => {
	assert.deepEqual(
		lerAceito(
			"Antes.  \n\n\n \t:::capitulo{#c1}  \n\n  Dentro. \n\n:::  \n\n\nDepois.",
		).conteudo,
		[
			"Antes.",
			{ tipo: "capitulo", id: "c1", atributos: {}, conteudo: ["Dentro."] },
			"Depois.",
		],
	);
	const conteudo = [
		"Antes. \n",
		{
			tipo: "capitulo",
			id: "c1",
			atributos: {},
			conteudo: ["\n  Dentro.\n\n"],
		},
		"\tDepois.",
	];
	const escrito = escreverMarcacao(conteudo);
	assert.equal(
		escrito,
		"Antes.&#x20;&#xA;\n\n:::capitulo{#c1}\n&#xA;&#x20; Dentro.\n&#xA;\n:::\n\n&#x9;Depois.",
	);
	assert.deepEqual(lerAceito(escrito).conteudo, conteudo);
});

test("parte vazia, partes seguidas e parte com tag na borda", () => {
	for (const conteudo of [
		[{ tipo: "capitulo", id: "c1", atributos: {}, conteudo: [] }],
		[
			{ tipo: "capitulo", id: "c1", atributos: {}, conteudo: [] },
			{ tipo: "capitulo", id: "c2", atributos: {}, conteudo: [ana] },
			ana,
			{ tipo: "capitulo", id: "c3", atributos: {}, conteudo: [ana, "."] },
		],
	] as ConteudoDoLivro[][])
		assert.deepEqual(lerAceito(escreverMarcacao(conteudo)).conteudo, conteudo);
	assert.equal(
		escreverMarcacao([
			{ tipo: "capitulo", id: "c1", atributos: {}, conteudo: [] },
		]),
		":::capitulo{#c1}\n:::",
	);
});

test("o texto que seria lido como cerca sai escapado, dentro e fora da parte", () => {
	const conteudo: ConteudoDoLivro[] = [
		":::\n:::capitulo{#c0}\n::",
		ana,
		{
			tipo: "capitulo",
			id: "c1",
			atributos: {
				sentimento: 'duas\n\nlinhas e "aspas"',
				natureza: "persuasiva",
				acao: "ler",
			},
			conteudo: ["::::\n:::capitulo\n:::", ana, "\n:::\n::"],
		},
	];
	const escrito = escreverMarcacao(conteudo);
	assert.deepEqual(lerAceito(escrito).conteudo, conteudo);
	assert.equal(lerAceito(escrito).partes.length, 1);
});

test("sem registro de partes, :::tipo no começo da linha segue como texto", () => {
	const texto = ":::capitulo{#c1}\nTexto de :pessoa[Ana Lima]{#ana_lima}.\n:::";
	const lido = lerMarcacao(texto, tiposDoLivro);
	assert.equal(lido.resultado, "lido");
	if (lido.resultado !== "lido") return;
	assert.deepEqual(lido.conteudo, [
		":::capitulo{#c1}\nTexto de ",
		{ tipo: "pessoa", id: "ana_lima", atributos: {}, rotulo: "Ana Lima" },
		".\n:::",
	]);
	assert.deepEqual(lido.partes, []);
	// e a escrita o escapa: lido de volta com partes, continua texto
	const escrito = escreverMarcacao(lido.conteudo);
	assert.deepEqual(lerAceito(escrito).conteudo, lido.conteudo);
	assert.deepEqual(lerAceito(escrito).partes, []);
});

test("com registro de partes, o que não é parte fica como texto, sem falha", () => {
	for (const texto of [
		"::capitulo{#c1} é diretiva de folha, que a marcação não usa",
		"no meio da linha :::capitulo{#c1} não abre parte",
		":::\numa cerca solta e ::: 3 dois-pontos antes de espaço",
		"\\:::capitulo{#c1}, escapada",
	]) {
		const lido = lerAceito(texto);
		assert.deepEqual(lido.partes, [], texto);
		assert.equal(lido.trechos.length, 1, texto);
	}
});

test("parte de tipo não registrado", () => {
	assert.deepEqual(falhas(":::anexo{#a1}\nTexto.\n:::"), [
		{ falha: "tipo_nao_registrado", tipo: "anexo" },
	]);
	// tipo de tag não é tipo de parte, e propriedade herdada de Object também não
	assert.deepEqual(falhas(":::pessoa{#ana_lima}\n:::"), [
		{ falha: "tipo_nao_registrado", tipo: "pessoa" },
	]);
	assert.deepEqual(falhas(":::constructor{#a}\n:::"), [
		{ falha: "tipo_nao_registrado", tipo: "constructor" },
	]);
	// e tipo de parte não é tipo de tag
	assert.deepEqual(falhas("O :capitulo[primeiro]{#c1}."), [
		{ falha: "tipo_nao_registrado", tipo: "capitulo" },
	]);
});

test("parte com atributo não declarado", () => {
	assert.deepEqual(falhas(":::livro{#livro cor=azul}\n:::"), [
		{ falha: "atributo_nao_declarado", tipo: "livro", atributo: "cor" },
	]);
	assert.deepEqual(falhas(":::livro{#livro .destaque}\n:::"), [
		{ falha: "atributo_nao_declarado", tipo: "livro", atributo: "class" },
	]);
});

test("parte com valor fora dos aceitos", () => {
	assert.deepEqual(
		falhas(":::prefacio{#prefacio natureza=poetica acao=ler}\n:::"),
		[
			{
				falha: "valor_fora_dos_aceitos",
				tipo: "prefacio",
				atributo: "natureza",
				valor: "poetica",
				aceitos: ["persuasiva", "funcional"],
			},
		],
	);
});

test("parte aberta sem fechar", () => {
	// o texto acaba
	assert.deepEqual(falhas(":::livro{#livro}\nTexto."), [
		{ falha: "parte_sem_fechamento", tipo: "livro" },
	]);
	assert.deepEqual(falhas(":::livro{#livro}"), [
		{ falha: "parte_sem_fechamento", tipo: "livro" },
	]);
	// a de fora fecha antes da de dentro
	assert.deepEqual(
		falhas("::::livro{#livro}\n:::prefacio{#prefacio}\nTexto.\n::::"),
		[{ falha: "parte_sem_fechamento", tipo: "prefacio" }],
	);
	// a de fora tem os mesmos dois-pontos da de dentro: a primeira cerca fecha a de fora
	assert.deepEqual(
		falhas(":::livro{#livro}\n:::prefacio{#prefacio}\nTexto.\n:::\n:::"),
		[{ falha: "parte_sem_fechamento", tipo: "prefacio" }],
	);
	// a cerca que fecha tem menos dois-pontos que a que abre
	assert.deepEqual(falhas("::::livro{#livro}\nTexto.\n:::"), [
		{ falha: "parte_sem_fechamento", tipo: "livro" },
	]);
});

test("parte sem id e sem atributo obrigatório", () => {
	assert.deepEqual(falhas(":::livro\n:::"), [
		{ falha: "id_ausente", tipo: "livro" },
	]);
	assert.deepEqual(falhas(":::prefacio{#prefacio natureza=funcional}\n:::"), [
		{
			falha: "atributo_obrigatorio_ausente",
			tipo: "prefacio",
			atributo: "acao",
			exigido: { por: "atributos_presentes", presentes: ["natureza"] },
		},
	]);
});

test("parte com rótulo", () => {
	assert.deepEqual(falhas(":::livro[O livro]{#livro}\nTexto.\n:::"), [
		{ falha: "rotulo_na_parte", tipo: "livro" },
	]);
});

test("abertura malformada: atributos sem fechar, texto depois deles e nome que não é de tipo", () => {
	for (const texto of [
		":::livro{#livro\nTexto.\n:::",
		":::livro{#livro} sobra\nTexto.\n:::",
		":::livro\t{#livro}\nTexto.\n:::",
		"  :::livro_\nTexto.\n:::",
	])
		assert.deepEqual(falhas(texto), [{ falha: "abertura_malformada" }], texto);
});

test("a leitura junta as falhas das partes e das tags, na ordem do texto, cada uma com o intervalo", () => {
	const texto =
		"::::livro{#livro cor=azul}\nDe :anexo[a]{#a}.\n:::nota{#n}\nTexto.\n:::\n  :::capitulo{#c1\n:::prefacio{#prefacio}\nSem fim.";
	const lido = lerMarcacao(texto, tiposDoLivro, partesDoLivro);
	assert.equal(lido.resultado, "recusado");
	if (lido.resultado !== "recusado") return;
	assert.deepEqual(
		lido.falhas.map(({ falha, intervalo }) => [
			falha,
			texto.slice(intervalo.inicio.deslocamento, intervalo.fim.deslocamento),
		]),
		[
			["atributo_nao_declarado", "::::livro{#livro cor=azul}"],
			["parte_sem_fechamento", "::::livro{#livro cor=azul}"],
			["tipo_nao_registrado", ":anexo[a]{#a}"],
			["tipo_nao_registrado", ":::nota{#n}"],
			["abertura_malformada", ":::capitulo{#c1"],
			["parte_sem_fechamento", ":::prefacio{#prefacio}"],
		],
	);
});

test("escreverMarcacao recusa a parte que não tem escrita como diretiva", () => {
	const parte = (parcial: Partial<Tag>): ParteNoTexto[] => [
		{ tipo: "capitulo", id: "c1", atributos: {}, conteudo: [], ...parcial },
	];
	assert.throws(() => escreverMarcacao(parte({ id: "" })), RangeError);
	assert.throws(
		() => escreverMarcacao(parte({ tipo: "com espaço" })),
		RangeError,
	);
	assert.throws(
		() => escreverMarcacao(parte({ atributos: { id: "b" } })),
		RangeError,
	);
	assert.throws(
		() => escreverMarcacao(parte({ atributos: { "a b": "c" } })),
		RangeError,
	);
	// a recusa alcança a parte de dentro
	assert.throws(
		() =>
			escreverMarcacao([
				{
					tipo: "livro",
					id: "livro",
					atributos: {},
					conteudo: parte({ id: "" }),
				},
			]),
		RangeError,
	);
});

/** Gerador pseudoaleatório com semente (mulberry32): o teste repete. */
function sorteador(semente: number) {
	let estado = semente;
	const proximo = () => {
		estado = (estado + 0x6d2b79f5) | 0;
		let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
	const inteiro = (limite: number) => Math.floor(proximo() * limite);
	const um = <T>(lista: readonly T[]): T => lista[inteiro(lista.length)] as T;
	return { proximo, inteiro, um };
}
type Sorteador = ReturnType<typeof sorteador>;

/** Os caracteres que o CommonMark, as diretivas ou o escape tratam de modo especial. */
const ALFABETO = [
	..."aZ9çã ",
	" ",
	"\n",
	"\t",
	...":[]{}#.=\"'\\*_`<>&;|!-+~()$%@/",
	"&#x20;",
	":isto",
	"::",
	":::",
	"\n:::",
	"\n::::capitulo",
	":::capitulo{#c}\n",
	"\n\n",
	"    ",
];

function textoAleatorio(s: Sorteador, maximo: number): string {
	let texto = "";
	const tamanho = 1 + s.inteiro(maximo);
	for (let i = 0; i < tamanho; i++) texto += s.um(ALFABETO);
	return texto;
}

function tagAleatoria(s: Sorteador): TagDoLivro & { rotulo: string } {
	const rotulo = s.proximo() < 0.15 ? "" : textoAleatorio(s, 8);
	const id = s.um(["a", "ana_lima", "2020-01", "a b", "#.{}"]);
	return s.proximo() < 0.5
		? { tipo: "data", id, atributos: {}, rotulo }
		: {
				tipo: "pessoa",
				id,
				atributos: s.proximo() < 0.5 ? {} : { papel: "editora" },
				rotulo,
			};
}

/** Conteúdo na forma que a leitura produz: sem texto vazio nem dois textos seguidos. */
function conteudoAleatorio(s: Sorteador, fundo: number): ConteudoDoLivro[] {
	const conteudo: ConteudoDoLivro[] = [];
	const quantos = s.inteiro(6);
	for (let i = 0; i < quantos; i++) {
		const anterior = conteudo.at(-1);
		const sorte = s.proximo();
		if (typeof anterior !== "string" && sorte < 0.45)
			conteudo.push(textoAleatorio(s, 16));
		else if (fundo > 0 && sorte < 0.75)
			conteudo.push({
				tipo: s.um(["livro", "prefacio", "introducao", "capitulo"]),
				id: s.um(["p", "c-1", "a b", 'aspas"', "#.{}"]),
				atributos: {},
				conteudo: conteudoAleatorio(s, fundo - 1),
			});
		else conteudo.push(tagAleatoria(s));
	}
	return conteudo.map((item) => {
		if (typeof item === "string" || !("conteudo" in item)) return item;
		if (item.tipo === "livro" || s.proximo() < 0.5) return item;
		// o valor da parte aceita até linha vazia: sai como referência na cerca
		return {
			...item,
			atributos: {
				natureza: "persuasiva",
				sentimento: textoAleatorio(s, 8),
				acao: textoAleatorio(s, 8),
			},
		};
	});
}

test("lerMarcacao(escreverMarcacao(x)) devolve x, em 3000 conteúdos aleatórios com partes aninhadas", () => {
	let comParteDentroDeParte = 0;
	for (let semente = 1; semente <= 3000; semente++) {
		const conteudo = conteudoAleatorio(sorteador(semente), 3);
		const escrito = escreverMarcacao(conteudo);
		const lido = lerMarcacao(escrito, tiposDoLivro, partesDoLivro);
		assert.deepEqual(
			lido.resultado === "lido" ? lido.conteudo : lido,
			conteudo,
			`semente ${semente}: ${JSON.stringify(escrito)}`,
		);
		if (lido.resultado !== "lido") continue;
		// escrever o que se leu devolve o mesmo texto: a forma é canônica
		assert.equal(
			escreverMarcacao(lido.conteudo),
			escrito,
			`semente ${semente}`,
		);
		if (lido.partes.some((parte) => parte.partes.length > 0))
			comParteDentroDeParte++;
	}
	assert.ok(comParteDentroDeParte > 300, String(comParteDentroDeParte));
});
