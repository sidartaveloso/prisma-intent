/**
 * O estado da sessão e o texto marcado: do conteúdo que o
 * `@prisma-intent/tags` lê para as faixas da sessão, e de volta, sem perda.
 */
import type { PeloMenosUm, Tag, TagNoTexto } from "@prisma-intent/core";
import {
	type Conteudo,
	escreverMarcacao,
	lerMarcacao,
	type ParteNoTexto,
} from "@prisma-intent/tags";
import type {
	ChaveDaParte,
	EstadoDaSessao,
	FalhaDeAbertura,
	ModeloDoDocumento,
	ObjetoDeclarado,
	ParteNaFaixa,
	TagNaFaixa,
} from "./escrita.types.ts";
import { contem, todasAsPartes } from "./faixas.ts";
import { atributosDaParte, parteDosAtributos } from "./intencao.ts";

export const ESTADO_VAZIO: EstadoDaSessao = {
	texto: "",
	tags: [],
	partes: [],
	sugestoes: [],
	recusadas: [],
	duvidas: [],
	pareceres: [],
};

export const mesmaParte = (a: ChaveDaParte, b: ChaveDaParte): boolean =>
	a.tipo === b.tipo && a.id === b.id;

export const chaveDe = ({ tipo, id }: ChaveDaParte): ChaveDaParte => ({
	tipo,
	id,
});

/** A parte que o modelo declara com essa chave. */
export const parteDoModelo = (modelo: ModeloDoDocumento, chave: ChaveDaParte) =>
	modelo.partes.find((parte) => mesmaParte(parte, chave));

/** O conteúdo que o `@prisma-intent/tags` escreve: os trechos e as partes. */
export function conteudoDoEstado(estado: EstadoDaSessao): Conteudo[] {
	const { texto } = estado;
	const montar = (
		inicio: number,
		fim: number,
		partes: readonly ParteNaFaixa[],
		tags: readonly TagNaFaixa[],
	): Conteudo[] => {
		const conteudo: Conteudo[] = [];
		let cursor = inicio;
		const textoAte = (ate: number) => {
			if (ate > cursor) conteudo.push(texto.slice(cursor, ate));
			cursor = Math.max(cursor, ate);
		};
		const soltas = tags.filter(
			(tag) => !partes.some((parte) => contem(parte.faixa, tag.faixa)),
		);
		let proxima = 0;
		const tagsAte = (ate: number) => {
			for (; proxima < soltas.length; proxima++) {
				const { faixa, tag } = soltas[proxima] as TagNaFaixa;
				if (faixa.inicio >= ate) break;
				textoAte(faixa.inicio);
				conteudo.push({
					...tag,
					rotulo: texto.slice(faixa.inicio, faixa.fim),
				});
				cursor = faixa.fim;
			}
		};
		for (const parte of partes) {
			tagsAte(parte.faixa.inicio);
			textoAte(parte.faixa.inicio);
			const item: ParteNoTexto = {
				tipo: parte.tipo,
				id: parte.id,
				atributos:
					parte.declarada === "no_texto"
						? { ...parte.atributos, ...atributosDaParte(parte.parte) }
						: parte.atributos,
				conteudo: montar(
					parte.faixa.inicio,
					parte.faixa.fim,
					parte.partes,
					tags.filter((tag) => contem(parte.faixa, tag.faixa)),
				),
			};
			conteudo.push(item);
			cursor = parte.faixa.fim;
		}
		tagsAte(fim + 1);
		textoAte(fim);
		return conteudo;
	};
	return montar(0, texto.length, estado.partes, estado.tags);
}

/** O texto marcado do estado, na forma canônica. */
export const marcacaoDoEstado = (estado: EstadoDaSessao): string =>
	escreverMarcacao(conteudoDoEstado(estado));

/**
 * Os objetos que as tags citam. Só os tipos que exigem objeto declarado
 * (`declaracao: "exigida"`) formam objeto; nos outros, o id é o próprio valor.
 */
export function objetosDoEstado(
	modelo: ModeloDoDocumento,
	tags: readonly TagNaFaixa[],
): ObjetoDeclarado[] {
	const objetos = new Map<string, ObjetoDeclarado>();
	for (const { faixa, tag } of tags) {
		if (modelo.tipos[tag.tipo]?.declaracao !== "exigida") continue;
		const anterior = objetos.get(tag.id);
		objetos.set(
			tag.id,
			anterior === undefined
				? {
						tipo: tag.tipo,
						id: tag.id,
						ficha: tag.atributos,
						citacoes: [faixa],
					}
				: {
						...anterior,
						ficha: { ...tag.atributos, ...anterior.ficha },
						citacoes: [...anterior.citacoes, faixa],
					},
		);
	}
	return [...objetos.values()];
}

/** O tipo com que o id já é citado, se for outro e os dois exigirem objeto. */
export function tipoJaDeclarado(
	modelo: ModeloDoDocumento,
	tags: readonly TagNaFaixa[],
	tag: Tag,
): string | undefined {
	if (modelo.tipos[tag.tipo]?.declaracao !== "exigida") return undefined;
	return objetosDoEstado(modelo, tags).find(
		(objeto) => objeto.id === tag.id && objeto.tipo !== tag.tipo,
	)?.tipo;
}

/** Lê um texto marcado para o estado de uma sessão, ou diz por que não dá. */
export function estadoDaMarcacao(
	modelo: ModeloDoDocumento,
	marcado: string,
):
	| { resultado: "lido"; estado: EstadoDaSessao }
	| { resultado: "recusado"; falhas: PeloMenosUm<FalhaDeAbertura> } {
	const lido = lerMarcacao(marcado, modelo.tipos, modelo.tiposDeParte);
	if (lido.resultado === "recusado")
		return {
			resultado: "recusado",
			falhas: [{ falha: "marcacao_recusada", falhas: lido.falhas }],
		};

	const falhas: FalhaDeAbertura[] = [];
	const tags: TagNaFaixa[] = [];
	const tipoDoObjeto = new Map<string, string>();
	let texto = "";

	const percorrer = (conteudo: readonly Conteudo[]): ParteNaFaixa[] => {
		const partes: ParteNaFaixa[] = [];
		for (const item of conteudo) {
			if (typeof item === "string") texto += item;
			else if ("conteudo" in item) partes.push(lerParte(item));
			else lerTag(item);
		}
		return partes;
	};

	const lerTag = ({ rotulo, ...tag }: TagNoTexto) => {
		if (rotulo === "") {
			falhas.push({ falha: "tag_sem_texto", tag });
			return;
		}
		const exigeObjeto = modelo.tipos[tag.tipo]?.declaracao === "exigida";
		const declarado = exigeObjeto ? tipoDoObjeto.get(tag.id) : undefined;
		if (exigeObjeto && declarado === undefined)
			tipoDoObjeto.set(tag.id, tag.tipo);
		if (declarado !== undefined && declarado !== tag.tipo)
			falhas.push({
				falha: "objeto_com_outro_tipo",
				id: tag.id,
				tipo: tag.tipo,
				declarado,
			});
		tags.push({
			faixa: { inicio: texto.length, fim: texto.length + rotulo.length },
			tag,
		});
		texto += rotulo;
	};

	const lerParte = (item: ParteNoTexto): ParteNaFaixa => {
		const chave = chaveDe(item);
		const inicio = texto.length;
		const partes = percorrer(item.conteudo);
		const base = { ...chave, faixa: { inicio, fim: texto.length }, partes };
		const doTexto = parteDosAtributos(item.atributos, modelo.tipos);
		const noModelo = parteDoModelo(modelo, chave) !== undefined;
		if (doTexto.intencao === "recusada") {
			falhas.push({
				falha: "intencao_recusada",
				parte: chave,
				falhas: doTexto.falhas,
			});
			return { ...base, atributos: {}, declarada: "no_modelo" };
		}
		if (doTexto.intencao === "declarada") {
			if (noModelo)
				falhas.push({ falha: "parte_ja_declarada_no_modelo", parte: chave });
			return {
				...base,
				atributos: doTexto.outros,
				declarada: "no_texto",
				parte: doTexto.parte,
			};
		}
		if (!noModelo) falhas.push({ falha: "parte_sem_intencao", parte: chave });
		return { ...base, atributos: doTexto.outros, declarada: "no_modelo" };
	};

	const partes = percorrer(lido.conteudo);
	const vistas: ChaveDaParte[] = [];
	for (const parte of todasAsPartes(partes)) {
		if (vistas.some((vista) => mesmaParte(vista, parte)))
			falhas.push({ falha: "parte_repetida", parte: chaveDe(parte) });
		vistas.push(parte);
	}

	const [primeira, ...demais] = falhas;
	if (primeira !== undefined)
		return { resultado: "recusado", falhas: [primeira, ...demais] };
	return {
		resultado: "lido",
		estado: { ...ESTADO_VAZIO, texto, tags, partes },
	};
}
