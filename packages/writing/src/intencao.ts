/**
 * A intenção declarada no texto: os atributos da parte (`:::tipo{#id
 * natureza="funcional" …}`) e a `ParteDeDocumento` do core que eles formam.
 *
 * O registro de partes confere o nome, o valor enumerado e a presença de cada
 * atributo. O que depende da natureza (a persuasiva não tem critério, a
 * funcional tem) é conferido aqui, ao montar a parte.
 */
import type {
	AtributoDeclarado,
	AtributosDaTag,
	InformacaoDoRegistro,
	ParteDeDocumento,
	PeloMenosUm,
	RegistroDeTipos,
} from "@prisma-intent/core";
import type { FalhaDaIntencao } from "./escrita.types.ts";

const livre = (descricao: string) =>
	({ descricao, valores: "livres", presenca: "opcional" }) as const;

/**
 * Os atributos com que uma parte declara a intenção no texto. Quem registra um
 * tipo de parte que aceita a intenção no texto os espalha nos atributos dele.
 *
 * @example
 * const tiposDeParte = registrarTipos({
 *   capitulo: {
 *     nome: "Capítulo",
 *     descricao: "Uma divisão do livro.",
 *     formaDoId: "^[a-z0-9_]+$",
 *     declaracao: "dispensada",
 *     atributos: ATRIBUTOS_DA_INTENCAO,
 *   },
 * });
 */
export const ATRIBUTOS_DA_INTENCAO = {
	natureza: {
		descricao: "Se a parte existe para provocar algo ou para servir a algo.",
		valores: "enumerados",
		aceitos: ["persuasiva", "funcional"],
		presenca: "opcional",
	},
	motivacao: livre("Por que a parte existe no documento."),
	sentimento: livre("Persuasiva: o que quem lê deve sentir."),
	acao: livre("O que se espera que quem lê faça."),
	proposito: livre("Funcional: para que a parte serve a quem lê."),
	criterio: livre(
		"Funcional: o que se observa quando a parte cumpriu o propósito.",
	),
	promete: livre(
		"Os dados que a parte promete carregar: tipos, ou tipo.atributo, separados por espaço.",
	),
	veda: livre(
		"Os dados que a parte não pode revelar: tipos, ou tipo.atributo, separados por espaço.",
	),
	precondicao: livre("O fato externo sem o qual a parte não pode existir."),
} as const satisfies Record<string, AtributoDeclarado>;

/** O nome de um atributo da intenção. */
export type AtributoDaIntencao = keyof typeof ATRIBUTOS_DA_INTENCAO;

const NOMES = Object.keys(ATRIBUTOS_DA_INTENCAO) as AtributoDaIntencao[];

/** O que os atributos de uma parte dizem da intenção dela. */
export type IntencaoNosAtributos =
	/** Nenhum atributo da intenção: a parte não a declara no texto. */
	| { intencao: "ausente"; outros: AtributosDaTag }
	| { intencao: "declarada"; parte: ParteDeDocumento; outros: AtributosDaTag }
	| { intencao: "recusada"; falhas: PeloMenosUm<FalhaDaIntencao> };

function informacaoDe(
	texto: string,
	atributo: "promete" | "veda",
	tipos: RegistroDeTipos,
	falhas: FalhaDaIntencao[],
): InformacaoDoRegistro[] {
	const lista: InformacaoDoRegistro[] = [];
	for (const valor of texto.split(/\s+/).filter((item) => item !== "")) {
		const ponto = valor.indexOf(".");
		const tipo = ponto === -1 ? valor : valor.slice(0, ponto);
		const doTipo = ponto === -1 ? undefined : valor.slice(ponto + 1);
		const registrado = Object.hasOwn(tipos, tipo) ? tipos[tipo] : undefined;
		if (
			registrado === undefined ||
			(doTipo !== undefined && !Object.hasOwn(registrado.atributos, doTipo))
		)
			falhas.push({ falha: "informacao_fora_do_registro", atributo, valor });
		else if (doTipo === undefined) lista.push({ alcance: "tipo", tipo });
		else lista.push({ alcance: "atributo", tipo, atributo: doTipo });
	}
	return lista;
}

/**
 * Monta a parte do core a partir dos atributos de uma parte no texto.
 *
 * `promete` e `veda` são conferidos contra o registro de tipos das tags. Os
 * atributos que não são da intenção voltam em `outros`.
 *
 * @example
 * parteDosAtributos({ natureza: "funcional", motivacao: "Abre o livro.",
 *   proposito: "Dizer quem escreveu.", acao: "Localizar a autora.",
 *   criterio: "A autora está marcada.", promete: "pessoa.papel" }, tipos)
 * // { intencao: "declarada", parte: { motivacao: "Abre o livro.", intencao: { natureza:
 * //   "funcional", … }, informacao: [{ alcance: "atributo", tipo: "pessoa", atributo:
 * //   "papel" }], informacaoVedada: [], precondicao: "dispensada" }, outros: {} }
 */
export function parteDosAtributos(
	atributos: AtributosDaTag,
	tipos: RegistroDeTipos,
): IntencaoNosAtributos {
	const outros = Object.fromEntries(
		Object.entries(atributos).filter(
			([nome]) => !NOMES.includes(nome as AtributoDaIntencao),
		),
	);
	const presentes = NOMES.filter((nome) => Object.hasOwn(atributos, nome));
	if (presentes.length === 0) return { intencao: "ausente", outros };

	const falhas: FalhaDaIntencao[] = [];
	const exigido = (atributo: AtributoDaIntencao): string => {
		if (!presentes.includes(atributo))
			falhas.push({ falha: "atributo_ausente", atributo });
		return atributos[atributo] ?? "";
	};
	const semCabimento = (...nomes: AtributoDaIntencao[]) => {
		for (const atributo of nomes)
			if (presentes.includes(atributo))
				falhas.push({ falha: "atributo_sem_cabimento", atributo });
	};

	const natureza = exigido("natureza");
	const motivacao = exigido("motivacao");
	const acao = exigido("acao");
	let intencao: ParteDeDocumento["intencao"];
	if (natureza === "persuasiva") {
		intencao = { natureza, sentimento: exigido("sentimento"), acao };
		semCabimento("proposito", "criterio");
	} else {
		intencao = {
			natureza: "funcional",
			proposito: exigido("proposito"),
			acao,
			criterioDeSucesso: exigido("criterio"),
		};
		semCabimento("sentimento");
	}
	const informacao = informacaoDe(
		atributos.promete ?? "",
		"promete",
		tipos,
		falhas,
	);
	const informacaoVedada = informacaoDe(
		atributos.veda ?? "",
		"veda",
		tipos,
		falhas,
	);

	const [primeira, ...demais] = falhas;
	if (primeira !== undefined)
		return { intencao: "recusada", falhas: [primeira, ...demais] };
	return {
		intencao: "declarada",
		parte: {
			motivacao,
			intencao,
			informacao,
			informacaoVedada,
			...(presentes.includes("precondicao")
				? {
						precondicao: "exigida",
						fatoExterno: atributos.precondicao ?? "",
					}
				: { precondicao: "dispensada" }),
		},
		outros,
	};
}

const emTexto = (lista: readonly InformacaoDoRegistro[]) =>
	lista
		.map((item) =>
			item.alcance === "tipo" ? item.tipo : `${item.tipo}.${item.atributo}`,
		)
		.join(" ");

/**
 * Os atributos que declaram, no texto, a intenção de uma parte do core.
 * Inversa de `parteDosAtributos`.
 */
export function atributosDaParte(parte: ParteDeDocumento): AtributosDaTag {
	const { intencao } = parte;
	return {
		natureza: intencao.natureza,
		motivacao: parte.motivacao,
		acao: intencao.acao,
		...(intencao.natureza === "persuasiva"
			? { sentimento: intencao.sentimento }
			: {
					proposito: intencao.proposito,
					criterio: intencao.criterioDeSucesso,
				}),
		...(parte.informacao.length > 0
			? { promete: emTexto(parte.informacao) }
			: {}),
		...(parte.informacaoVedada.length > 0
			? { veda: emTexto(parte.informacaoVedada) }
			: {}),
		...(parte.precondicao === "exigida"
			? { precondicao: parte.fatoExterno }
			: {}),
	};
}
