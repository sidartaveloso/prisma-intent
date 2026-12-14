/**
 * A conferência: parte por parte, se a intenção foi cumprida, não foi ou está
 * por confirmar. Cada parte responde só pela promessa dela, contra as tags do
 * texto que ela envolve. A vedação desce: o que a parte de fora não pode
 * revelar, as de dentro também não podem.
 */
import type {
	InformacaoDoRegistro,
	InformacaoVedada,
	ParteDeDocumento,
	ResultadoDaConferencia,
} from "@prisma-intent/core";
import {
	chaveDe,
	mesmaParte,
	objetosDoEstado,
	parteDoModelo,
} from "./documento.ts";
import type {
	ConferenciaDaParte,
	ContextoNoCursor,
	DescumprimentoDaParte,
	EstadoDaSessao,
	Faixa,
	ModeloDoDocumento,
	ParteNaFaixa,
	ParteNaPilha,
	Prontidao,
	TagNaFaixa,
} from "./escrita.types.ts";
import { contem, pilhaEm, todasAsPartes } from "./faixas.ts";

/** A parte do core que vale para a parte do texto: a do texto, ou a do modelo. */
export function intencaoDe(
	modelo: ModeloDoDocumento,
	parte: ParteNaFaixa,
): ParteDeDocumento | undefined {
	return parte.declarada === "no_texto"
		? parte.parte
		: parteDoModelo(modelo, parte)?.parte;
}

/** O texto da faixa tem a tag do tipo, ou a tag do tipo com o atributo. */
function aparece(
	informacao: InformacaoDoRegistro,
	tags: readonly TagNaFaixa[],
	faixa: Faixa,
): boolean {
	return tags.some(
		({ faixa: daTag, tag }) =>
			contem(faixa, daTag) &&
			tag.tipo === informacao.tipo &&
			(informacao.alcance === "tipo" ||
				Object.hasOwn(tag.atributos, informacao.atributo)),
	);
}

/** O que a parte prometeu e o texto dela ainda não tem. */
const oQueFalta = (
	declarada: ParteDeDocumento,
	tags: readonly TagNaFaixa[],
	faixa: Faixa,
) => declarada.informacao.filter((item) => !aparece(item, tags, faixa));

function conferirParte(
	modelo: ModeloDoDocumento,
	estado: EstadoDaSessao,
	parte: ParteNaFaixa,
	vedadoPorFora: readonly InformacaoVedada[],
): ConferenciaDaParte[] {
	const declarada = intencaoDe(modelo, parte);
	const vedado = [...vedadoPorFora, ...(declarada?.informacaoVedada ?? [])];
	const dasDeDentro = parte.partes.flatMap((dentro) =>
		conferirParte(modelo, estado, dentro, vedado),
	);
	if (declarada === undefined) return dasDeDentro;

	const descumprimentos: DescumprimentoDaParte[] = [
		...oQueFalta(declarada, estado.tags, parte.faixa).map(
			(informacao) => ({ descumprimento: "falta", informacao }) as const,
		),
		...vedado
			.filter((item) => aparece(item, estado.tags, parte.faixa))
			.map((informacao) => ({ descumprimento: "excede", informacao }) as const),
	];
	let resultado: ResultadoDaConferencia<DescumprimentoDaParte>;
	let impedeAProntidao: boolean;
	const [primeiro, ...demais] = descumprimentos;
	if (primeiro !== undefined) {
		resultado = {
			estado: "nao_cumprida",
			descumprimentos: [primeiro, ...demais],
		};
		impedeAProntidao = true;
	} else if (declarada.intencao.natureza === "funcional") {
		resultado = { estado: "cumprida" };
		impedeAProntidao = false;
	} else {
		const parecer = estado.pareceres.find((dado) =>
			mesmaParte(dado.parte, parte),
		);
		const texto = estado.texto.slice(parte.faixa.inicio, parte.faixa.fim);
		if (parecer === undefined)
			resultado = {
				estado: "a_confirmar",
				porque: "A intenção persuasiva aguarda o parecer de um avaliador.",
			};
		else if (parecer.texto !== texto)
			resultado = {
				estado: "a_confirmar",
				porque: "O texto da parte mudou depois do parecer.",
			};
		else if (parecer.parecer === "cumpre") resultado = { estado: "cumprida" };
		else
			resultado = {
				estado: "nao_cumprida",
				descumprimentos: [
					{
						descumprimento: "parecer",
						justificativa: parecer.justificativa,
						procedencia: parecer.procedencia,
					},
				],
			};
		impedeAProntidao =
			resultado.estado !== "cumprida" && modelo.parecer === "impede";
	}
	return [
		{
			parte: chaveDe(parte),
			declarada: parte.declarada,
			resultado,
			impedeAProntidao,
		},
		...dasDeDentro,
	];
}

/**
 * Confere cada parte do documento: as do texto, na ordem, e depois as que o
 * modelo declara e o texto não tem, que não cumprem por ausência.
 */
export function conferirEstado(
	modelo: ModeloDoDocumento,
	estado: EstadoDaSessao,
): ConferenciaDaParte[] {
	const noTexto = todasAsPartes(estado.partes);
	return [
		...estado.partes.flatMap((parte) =>
			conferirParte(modelo, estado, parte, []),
		),
		...modelo.partes
			.filter(
				(doModelo) => !noTexto.some((parte) => mesmaParte(parte, doModelo)),
			)
			.map(
				(doModelo): ConferenciaDaParte => ({
					parte: chaveDe(doModelo),
					declarada: "no_modelo",
					resultado: {
						estado: "nao_cumprida",
						descumprimentos: [{ descumprimento: "ausente" }],
					},
					impedeAProntidao: true,
				}),
			),
	];
}

/** O documento está pronto quando nenhuma conferência impede. */
export function prontidaoDoEstado(
	modelo: ModeloDoDocumento,
	estado: EstadoDaSessao,
): Prontidao {
	const [primeira, ...demais] = conferirEstado(modelo, estado).filter(
		(conferencia) => conferencia.impedeAProntidao,
	);
	return primeira === undefined
		? { prontidao: "pronto" }
		: { prontidao: "pendente", impedem: [primeira, ...demais] };
}

/** O contexto num ponto do texto: a pilha de partes, os objetos, o que falta e o vedado. */
export function contextoDoEstado(
	modelo: ModeloDoDocumento,
	estado: EstadoDaSessao,
	posicao: number,
): ContextoNoCursor {
	const noTexto = Math.min(
		Math.max(0, Math.trunc(posicao)),
		estado.texto.length,
	);
	const abertas = pilhaEm(estado.partes, noTexto);
	const pilha = abertas.flatMap((parte): ParteNaPilha[] => {
		const declarada = intencaoDe(modelo, parte);
		return declarada === undefined
			? []
			: [{ ...chaveDe(parte), declarada: parte.declarada, parte: declarada }];
	});
	const atual = abertas.at(-1);
	const daAtual = atual === undefined ? undefined : intencaoDe(modelo, atual);
	return {
		posicao: noTexto,
		pilha,
		objetos: objetosDoEstado(modelo, estado.tags),
		falta:
			atual === undefined || daAtual === undefined
				? []
				: oQueFalta(daAtual, estado.tags, atual.faixa),
		vedado: pilha.flatMap(({ parte }) => parte.informacaoVedada),
	};
}
