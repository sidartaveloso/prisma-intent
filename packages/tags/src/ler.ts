/**
 * Leitura da marcação: texto com diretivas de texto do CommonMark
 * (`:tipo[rótulo]{#id atributo="valor"}`) para trechos do core e, quando há
 * registro de partes, com diretivas de bloco (`:::tipo{#id}` até `:::`) para
 * as partes que envolvem esses trechos.
 *
 * A árvore do `mdast-util-from-markdown` diz onde estão as tags, com o nome e
 * os atributos já decodificados. O texto livre entre elas sai da fonte, com os
 * escapes (`\:`) e as referências (`&#x20;`) decodificados pelo próprio
 * micromark: o CommonMark corta o recuo das linhas de continuação e transforma
 * dois espaços no fim da linha em quebra, e o texto corrido tem de voltar igual
 * ao original.
 */
import type {
	PeloMenosUm,
	RegistroDeTipos,
	Tag,
	TipoDeElemento,
	Trecho,
} from "@prisma-intent/core";
import type { Paragraph, PhrasingContent, RootContent } from "mdast";
import {
	type ContainerDirective,
	directiveFromMarkdown,
	type TextDirective,
} from "mdast-util-directive";
import { fromMarkdown } from "mdast-util-from-markdown";
import { directive } from "micromark-extension-directive";
import { decodeString } from "micromark-util-decode-string";
import { NOME_DO_TIPO } from "./nomes.ts";
import type {
	Conteudo,
	FalhaDeMarcacao,
	Intervalo,
	ParteLida,
	ParteNoTexto,
	Pedaco,
	PontoNoTexto,
	ResultadoDaLeitura,
} from "./tipos.ts";

/**
 * As construções do CommonMark que a marcação não usa. Desligadas, um `*`, um
 * `#` no começo da linha ou quatro espaços de recuo são texto. Ficam ligados o
 * parágrafo, o escape com `\` e a referência (`&#x20;`), que a escrita usa.
 */
const DESLIGADAS = [
	"attention",
	"autolink",
	"blockQuote",
	"codeFenced",
	"codeIndented",
	"codeText",
	"definition",
	"hardBreakEscape",
	"headingAtx",
	"htmlFlow",
	"htmlText",
	"labelEnd",
	"labelStartImage",
	"labelStartLink",
	"list",
	"setextUnderline",
	"thematicBreak",
];

/**
 * Da extensão de diretivas, a de texto e, quando se leem partes, a de bloco
 * (`:::nome`). As de folha (`::nome`) e de bloco não têm nome de construção, e
 * o `disable` não as alcança: ficam de fora por não serem registradas. A de
 * bloco é a única das duas que é `concrete`.
 */
const { text: DIRETIVA_DE_TEXTO, flow: DE_FOLHA_E_DE_BLOCO } = directive();
const DOIS_PONTOS = 58;
const DIRETIVA_DE_BLOCO = [DE_FOLHA_E_DE_BLOCO?.[DOIS_PONTOS] ?? []]
	.flat()
	.filter((construcao) => construcao.concrete === true);

const OPCOES_SEM_PARTES = {
	extensions: [{ text: DIRETIVA_DE_TEXTO }, { disable: { null: DESLIGADAS } }],
	mdastExtensions: [directiveFromMarkdown()],
};

const OPCOES_COM_PARTES = {
	extensions: [
		{
			text: DIRETIVA_DE_TEXTO,
			flow: { [DOIS_PONTOS]: DIRETIVA_DE_BLOCO },
		},
		{ disable: { null: DESLIGADAS } },
	],
	mdastExtensions: [directiveFromMarkdown()],
};

/** Espaço, tabulação e quebra de linha: o branco que, junto a uma cerca, é marcação. */
const BRANCO = /[ \t\r\n]/;

/** A linha que só tem a cerca de fechamento. */
const CERCA_QUE_FECHA = /^[ \t]*(:+)[ \t\r]*$/;

/**
 * Linha que começa como abertura de parte: `:::` e um nome. A que abre uma
 * parte está na árvore; a que não abre é recusada.
 */
const COMECO_DE_ABERTURA = /^[ \t]*(:{3,}[\p{L}\p{N}].*)$/gmu;

/** Converte deslocamento em linha e coluna. */
function localizador(texto: string): (deslocamento: number) => PontoNoTexto {
	const inicios = [0];
	for (let i = 0; i < texto.length; i++)
		if (texto[i] === "\n") inicios.push(i + 1);
	return (deslocamento) => {
		let baixo = 0;
		let alto = inicios.length - 1;
		while (baixo < alto) {
			const meio = (baixo + alto + 1) >> 1;
			if ((inicios[meio] ?? 0) <= deslocamento) baixo = meio;
			else alto = meio - 1;
		}
		return {
			linha: baixo + 1,
			coluna: deslocamento - (inicios[baixo] ?? 0) + 1,
			deslocamento,
		};
	};
}

/** O índice do `]` que fecha o `[` em `abre`, com colchetes equilibrados e escapes. */
function fechamentoDoRotulo(texto: string, abre: number): number {
	let profundidade = 0;
	for (let i = abre; i < texto.length; i++) {
		const caractere = texto[i];
		if (caractere === "\\") i++;
		else if (caractere === "[") profundidade++;
		else if (caractere === "]" && --profundidade === 0) return i;
	}
	return -1;
}

/** Uma diretiva de texto, com o que a fonte diz dela. */
interface Diretiva {
	no: TextDirective;
	inicio: number;
	fim: number;
	/** Interior do rótulo, na fonte; ausente quando não há `[…]`. */
	rotulo: { inicio: number; fim: number } | undefined;
	temAtributos: boolean;
}

function diretiva(texto: string, no: TextDirective): Diretiva {
	const inicio = no.position?.start.offset ?? 0;
	const fim = no.position?.end.offset ?? inicio;
	const abre = inicio + 1 + no.name.length;
	const fecha = texto[abre] === "[" ? fechamentoDoRotulo(texto, abre) : -1;
	return {
		no,
		inicio,
		fim,
		rotulo:
			fecha === -1 || fecha >= fim
				? undefined
				: { inicio: abre + 1, fim: fecha },
		temAtributos: texto[fim - 1] === "}",
	};
}

/**
 * Diretiva que fica como texto: a sem rótulo e sem atributos, como o `:30` de
 * `10:30` ou o `:1` de `3:1`, que não pode ser tag porque toda tag tem `#id`; e
 * a de nome que não se escreve como diretiva (o micromark aceita `:` seguido
 * de tabulação).
 */
function nua(texto: string, d: Diretiva): boolean {
	if (!NOME_DO_TIPO.test(d.no.name)) return true;
	return (
		d.rotulo === undefined &&
		!d.temAtributos &&
		texto[d.fim] !== "[" &&
		texto[d.fim] !== "{"
	);
}

function diretivasDoParagrafo(paragrafo: Paragraph): TextDirective[] {
	return paragrafo.children.filter(
		(filho: PhrasingContent): filho is TextDirective =>
			filho.type === "textDirective",
	);
}

/** Confere uma tag contra o catálogo; devolve as falhas dela. */
function conferir(
	texto: string,
	d: Diretiva,
	catalogo: RegistroDeTipos,
	intervalo: Intervalo,
): FalhaDeMarcacao[] {
	const tipo = d.no.name;
	if (!d.temAtributos && (texto[d.fim] === "{" || texto[d.fim] === "["))
		return [
			{
				falha: "tag_sem_fechamento",
				tipo,
				aberto: texto[d.fim] === "{" ? "atributos" : "rotulo",
				intervalo,
			},
		];
	const falhas: FalhaDeMarcacao[] = [];
	const aninhada = d.no.children.find(
		(filho) =>
			filho.type === "textDirective" &&
			!nua(texto, diretiva(texto, filho as TextDirective)),
	);
	if (aninhada) falhas.push({ falha: "tag_no_rotulo", tipo, intervalo });
	return [
		...falhas,
		...conferirNoRegistro(tipo, d.no.attributes, catalogo, intervalo),
	];
}

/**
 * Confere o tipo, o id e os atributos de uma diretiva, de texto ou de bloco,
 * contra o registro dela.
 */
function conferirNoRegistro(
	tipo: string,
	atributosDaDiretiva: TextDirective["attributes"],
	registro: RegistroDeTipos,
	intervalo: Intervalo,
): FalhaDeMarcacao[] {
	if (!Object.hasOwn(registro, tipo))
		return [{ falha: "tipo_nao_registrado", tipo, intervalo }];
	const falhas: FalhaDeMarcacao[] = [];
	const declarado = registro[tipo] as TipoDeElemento;
	const { id, ...atributos } = atributosDaDiretiva ?? {};
	if (!id) falhas.push({ falha: "id_ausente", tipo, intervalo });
	const presentes = Object.keys(atributos);
	for (const atributo of presentes) {
		if (!Object.hasOwn(declarado.atributos, atributo)) {
			falhas.push({
				falha: "atributo_nao_declarado",
				tipo,
				atributo,
				intervalo,
			});
			continue;
		}
		const regra = declarado.atributos[atributo];
		const valor = atributos[atributo] ?? "";
		if (regra?.valores === "enumerados" && !regra.aceitos.includes(valor))
			falhas.push({
				falha: "valor_fora_dos_aceitos",
				tipo,
				atributo,
				valor,
				aceitos: regra.aceitos,
				intervalo,
			});
	}
	for (const [atributo, regra] of Object.entries(declarado.atributos)) {
		if (presentes.includes(atributo) || regra.presenca === "opcional") continue;
		if (regra.presenca === "obrigatoria") {
			falhas.push({
				falha: "atributo_obrigatorio_ausente",
				tipo,
				atributo,
				exigido: { por: "sempre" },
				intervalo,
			});
			continue;
		}
		const [primeiro, ...outros] = regra.presente.filter((nome) =>
			presentes.includes(nome),
		);
		if (primeiro !== undefined)
			falhas.push({
				falha: "atributo_obrigatorio_ausente",
				tipo,
				atributo,
				exigido: {
					por: "atributos_presentes",
					presentes: [primeiro, ...outros],
				},
				intervalo,
			});
	}
	return falhas;
}

/** O id e os atributos de uma diretiva, como a tag do core os guarda. */
function idEAtributos(atributosDaDiretiva: TextDirective["attributes"]) {
	const { id, ...atributos } = atributosDaDiretiva ?? {};
	return {
		id: id ?? "",
		atributos: Object.fromEntries(
			Object.entries(atributos).map(([nome, valor]) => [nome, valor ?? ""]),
		),
	};
}

/**
 * Lê um texto com tags, conferindo cada uma contra o catálogo.
 *
 * Texto sem tag volta como um trecho só (ou nenhum, se for vazio). Os trechos
 * nunca têm texto vazio nem dois textos seguidos, a não ser com a borda de uma
 * parte entre eles. Uma falha em qualquer tag ou parte recusa a leitura
 * inteira, com todas as falhas encontradas, na ordem do texto.
 *
 * Com o registro de partes, lê também as partes do documento: a linha
 * `:::tipo{#id atributo="valor"}` abre a parte e a linha `:::` a fecha. A
 * parte de fora leva mais dois-pontos que as de dentro. As cercas e o branco
 * encostado nelas (espaço, tabulação, quebra de linha) são marcação, e não
 * texto. Sem o registro de partes, `:::tipo` no começo da linha é texto.
 *
 * @example
 * lerMarcacao("Assina :parte[a locadora]{#locadora atributo=\"nome\"}.", tipos)
 * // { resultado: "lido", trechos: ["Assina ", { tipo: "parte", id: "locadora",
 * //   atributos: { atributo: "nome" }, rotulo: "a locadora" }, "."], pedacos: [...],
 * //   conteudo: [...], partes: [] }
 *
 * @example
 * lerMarcacao(":::prefacio{#prefacio}\nEscrito por :pessoa[Ana]{#ana}.\n:::", tipos, partes)
 * // { resultado: "lido", trechos: ["Escrito por ", { tipo: "pessoa", ... }, "."],
 * //   conteudo: [{ tipo: "prefacio", id: "prefacio", atributos: {},
 * //     conteudo: ["Escrito por ", { tipo: "pessoa", ... }, "."] }],
 * //   partes: [{ parte: { tipo: "prefacio", id: "prefacio", atributos: {} },
 * //     intervalo, interior, pedacos: { inicio: 0, fim: 3 }, partes: [] }], pedacos: [...] }
 */
export function lerMarcacao<
	TTipo extends string,
	TParte extends string = never,
>(
	texto: string,
	catalogo: RegistroDeTipos<TTipo>,
	partes?: RegistroDeTipos<TParte>,
): ResultadoDaLeitura<Tag<TTipo>, Tag<TParte>> {
	type TagLida = Tag<TTipo>;
	type TipoDeParte = Tag<TParte>;
	const arvore = fromMarkdown(
		texto,
		partes === undefined ? OPCOES_SEM_PARTES : OPCOES_COM_PARTES,
	);
	const ponto = localizador(texto);
	const pedacos: Pedaco<TagLida>[] = [];
	const falhas: FalhaDeMarcacao[] = [];
	const aberturas = new Set<number>();
	/** Onde entram os trechos e as partes que se leem: a raiz ou a parte aberta. */
	let conteudo: Conteudo<TagLida, TipoDeParte>[] = [];
	let partesLidas: ParteLida<TipoDeParte>[] = [];
	const raiz = { conteudo, partesLidas };
	let cursor = 0;

	const guardar = (pedaco: Pedaco<TagLida>) => {
		pedacos.push(pedaco);
		conteudo.push(pedaco.trecho);
	};

	/** O texto do cursor até `fim`; antes de uma cerca, sem o branco do fim. */
	const textoAte = (fim: number, ate: "o_ponto" | "a_cerca" = "o_ponto") => {
		let limite = fim;
		if (ate === "a_cerca")
			while (limite > cursor && BRANCO.test(texto[limite - 1] ?? "")) limite--;
		if (limite > cursor)
			guardar({
				trecho: decodeString(texto.slice(cursor, limite)),
				intervalo: { inicio: ponto(cursor), fim: ponto(limite) },
			});
	};

	/** Depois de uma cerca, o cursor pula o branco. */
	const pularBranco = (de: number) => {
		let depois = de;
		while (depois < texto.length && BRANCO.test(texto[depois] ?? "")) depois++;
		return depois;
	};

	const lerTags = (paragrafo: Paragraph) => {
		for (const no of diretivasDoParagrafo(paragrafo)) {
			const d = diretiva(texto, no);
			if (nua(texto, d)) continue;
			const intervalo = { inicio: ponto(d.inicio), fim: ponto(d.fim) };
			const daTag = conferir(texto, d, catalogo as RegistroDeTipos, intervalo);
			falhas.push(...daTag);
			textoAte(d.inicio);
			cursor = d.fim;
			if (daTag.length > 0) continue;
			guardar({
				trecho: {
					tipo: no.name as TTipo,
					...idEAtributos(no.attributes),
					rotulo: d.rotulo
						? decodeString(texto.slice(d.rotulo.inicio, d.rotulo.fim))
						: "",
				},
				intervalo,
			});
		}
	};

	const lerParte = (no: ContainerDirective, registro: RegistroDeTipos) => {
		const inicio = no.position?.start.offset ?? 0;
		const fimDoNo = no.position?.end.offset ?? inicio;
		aberturas.add(inicio);
		let doisPontos = 0;
		while (texto[inicio + doisPontos] === ":") doisPontos++;
		const quebra = texto.indexOf("\n", inicio);
		const fimDaLinha = quebra === -1 || quebra > fimDoNo ? fimDoNo : quebra;
		let fimDaAbertura = fimDaLinha;
		while (BRANCO.test(texto[fimDaAbertura - 1] ?? "")) fimDaAbertura--;
		const ultimaLinha = texto.lastIndexOf("\n", fimDoNo - 1) + 1;
		const cerca = CERCA_QUE_FECHA.exec(texto.slice(ultimaLinha, fimDoNo));
		const fechada =
			ultimaLinha > inicio && (cerca?.[1]?.length ?? 0) >= doisPontos;
		const abertura = { inicio: ponto(inicio), fim: ponto(fimDaAbertura) };

		const tipo = no.name;
		const [primeiro] = no.children;
		const rotulo =
			primeiro?.type === "paragraph" && primeiro.data?.directiveLabel === true
				? primeiro
				: undefined;
		const daParte: FalhaDeMarcacao[] = NOME_DO_TIPO.test(tipo)
			? conferirNoRegistro(tipo, no.attributes, registro, abertura)
			: [{ falha: "abertura_malformada", intervalo: abertura }];
		if (rotulo)
			daParte.push({ falha: "rotulo_na_parte", tipo, intervalo: abertura });
		if (!fechada)
			daParte.push({
				falha: "parte_sem_fechamento",
				tipo,
				intervalo: abertura,
			});
		falhas.push(...daParte);

		textoAte(inicio, "a_cerca");
		cursor = pularBranco(fimDaLinha);
		const fora = { conteudo, partesLidas };
		const primeiroPedaco = pedacos.length;
		conteudo = [];
		partesLidas = [];
		lerBlocos(
			no.children.filter((filho) => filho !== rotulo),
			registro,
		);
		if (fechada) {
			textoAte(ultimaLinha, "a_cerca");
			cursor = pularBranco(fimDoNo);
		} else {
			textoAte(fimDoNo);
			cursor = Math.max(cursor, fimDoNo);
		}
		const dentro = { conteudo, partesLidas };
		({ conteudo, partesLidas } = fora);
		if (daParte.length > 0) return;

		const parte = {
			tipo: tipo as TParte,
			...idEAtributos(no.attributes),
		};
		conteudo.push({
			...parte,
			conteudo: dentro.conteudo,
		} as ParteNoTexto<TipoDeParte, TagLida>);
		partesLidas.push({
			parte,
			intervalo: { inicio: abertura.inicio, fim: ponto(fimDoNo) },
			interior: {
				inicio: ponto(Math.min(fimDaLinha + 1, ultimaLinha)),
				fim: ponto(ultimaLinha),
			},
			pedacos: { inicio: primeiroPedaco, fim: pedacos.length },
			partes: dentro.partesLidas,
		});
	};

	function lerBlocos(
		blocos: readonly RootContent[],
		registro: RegistroDeTipos,
	) {
		for (const bloco of blocos) {
			if (bloco.type === "paragraph") lerTags(bloco);
			else if (bloco.type === "containerDirective") lerParte(bloco, registro);
		}
	}

	if (partes === undefined) {
		for (const paragrafo of arvore.children)
			if (paragrafo.type === "paragraph") lerTags(paragrafo);
	} else {
		lerBlocos(arvore.children, partes as RegistroDeTipos);
		for (const achado of texto.matchAll(COMECO_DE_ABERTURA)) {
			const linha = achado[1] ?? "";
			const inicio = achado.index + achado[0].length - linha.length;
			if (aberturas.has(inicio)) continue;
			falhas.push({
				falha: "abertura_malformada",
				intervalo: {
					inicio: ponto(inicio),
					fim: ponto(inicio + linha.trimEnd().length),
				},
			});
		}
		falhas.sort(
			(a, b) =>
				a.intervalo.inicio.deslocamento - b.intervalo.inicio.deslocamento,
		);
	}
	textoAte(texto.length);

	const [primeira, ...outras] = falhas;
	if (primeira !== undefined)
		return {
			resultado: "recusado",
			falhas: [primeira, ...outras] as PeloMenosUm<FalhaDeMarcacao>,
		};
	return {
		resultado: "lido",
		trechos: pedacos.map((pedaco) => pedaco.trecho as Trecho<TagLida>),
		pedacos,
		conteudo: raiz.conteudo,
		partes: raiz.partesLidas,
	};
}
