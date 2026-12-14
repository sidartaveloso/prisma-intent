/**
 * A suíte de contrato da sessão de escrita: os casos que qualquer
 * implementação de `FabricaDeSessao` tem de passar para se comportar como a
 * deste pacote.
 *
 * Não depende de biblioteca de teste: cada caso é um nome e uma função que
 * lança `Error` quando o comportamento difere. Quem implementa roda os casos
 * no executor que usa.
 *
 * @example
 * import { test } from "node:test";
 * for (const caso of casosDoContrato(minhaFabrica)) test(caso.nome, caso.rodar);
 */
import {
	type ParteDeDocumento,
	registrarTipos,
	type Tag,
} from "@prisma-intent/core";
import type {
	FabricaDeSessao,
	Faixa,
	ResultadoDaOperacao,
	SessaoDeEscrita,
} from "./escrita.types.ts";
import { ATRIBUTOS_DA_INTENCAO } from "./intencao.ts";
import { definirModelo } from "./modelo.ts";

/** Um caso do contrato: o que se espera e a função que confere. */
export interface CasoDoContrato {
	nome: string;
	/** Lança `Error` quando a implementação não se comporta como o contrato. */
	rodar(): void;
}

const tipos = registrarTipos({
	pessoa: {
		nome: "Pessoa",
		descricao: "Quem escreveu, editou ou é citado no livro.",
		formaDoId: "^[a-z_]+$",
		declaracao: "exigida",
		atributos: {
			papel: {
				descricao: "O que a pessoa fez no livro.",
				valores: "enumerados",
				aceitos: ["autora", "editora"],
				presenca: "opcional",
			},
			tratamento: {
				descricao: "Como a pessoa é chamada.",
				valores: "livres",
				presenca: "opcional",
			},
		},
	},
	obra: {
		nome: "Obra",
		descricao: "Um livro citado.",
		formaDoId: "^[a-z_]+$",
		declaracao: "exigida",
		atributos: {},
	},
	data: {
		nome: "Data",
		descricao: "Um dia, um mês ou um ano.",
		formaDoId: "^[0-9-]+$",
		declaracao: "dispensada",
		atributos: {},
	},
	desfecho: {
		nome: "Desfecho",
		descricao: "Como a história termina.",
		formaDoId: "^[a-z_]+$",
		declaracao: "dispensada",
		atributos: {},
	},
});

const parteDeclaradaNoModelo = (nome: string, descricao: string) =>
	({
		nome,
		descricao,
		formaDoId: "^[a-z0-9_]+$",
		declaracao: "exigida",
		atributos: {},
	}) as const;

const tiposDeParte = registrarTipos({
	prefacio: parteDeclaradaNoModelo("Prefácio", "Quem escreveu e quando."),
	dedicatoria: parteDeclaradaNoModelo("Dedicatória", "A quem o livro se dá."),
	capitulo: {
		nome: "Capítulo",
		descricao: "Uma divisão do livro, com a intenção declarada no texto.",
		formaDoId: "^[a-z0-9_]+$",
		declaracao: "dispensada",
		atributos: {
			...ATRIBUTOS_DA_INTENCAO,
			numero: {
				descricao: "A ordem do capítulo.",
				valores: "livres",
				presenca: "opcional",
			},
		},
	},
});

const PARTES_DO_MODELO = [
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
			informacaoVedada: [{ alcance: "tipo", tipo: "desfecho" }],
			precondicao: "dispensada",
		},
	},
	{
		tipo: "dedicatoria",
		id: "dedicatoria",
		parte: {
			motivacao: "O livro se dá a alguém antes de começar.",
			intencao: {
				natureza: "persuasiva",
				sentimento: "Acolhimento.",
				acao: "Seguir para a primeira página.",
			},
			informacao: [],
			informacaoVedada: [],
			precondicao: "dispensada",
		},
	},
] as const;

/** O modelo de um livro fictício: prefácio e dedicatória declarados no modelo, capítulos no texto. */
const modeloDoLivro = definirModelo({
	tipos,
	tiposDeParte,
	partes: PARTES_DO_MODELO,
	parecer: "aconselha",
});

const LIVRO = `:::prefacio{#prefacio}
Escrito por :pessoa[Ana Lima]{#ana_lima papel="autora"} em :data[2020]{#2020}.
:::

:::dedicatoria{#dedicatoria}
Para quem lê devagar.
:::`;

/** A intenção que um capítulo declara no texto. */
const intencaoDoCapitulo = (
	dados: Pick<
		Partial<ParteDeDocumento>,
		"informacao" | "informacaoVedada"
	> = {},
): ParteDeDocumento => ({
	motivacao: "A história precisa andar.",
	intencao: {
		natureza: "funcional",
		proposito: "Apresentar quem aparece.",
		acao: "Reconhecer as pessoas.",
		criterioDeSucesso: "Cada pessoa está marcada.",
	},
	informacao: dados.informacao ?? [],
	informacaoVedada: dados.informacaoVedada ?? [],
	precondicao: "dispensada",
});

/** Texto estável de um valor, com as chaves em ordem, para comparar e mostrar. */
function estavel(valor: unknown): string {
	return (
		JSON.stringify(valor, (_chave, dado) =>
			dado !== null && typeof dado === "object" && !Array.isArray(dado)
				? Object.fromEntries(
						Object.entries(dado).sort(([a], [b]) => a.localeCompare(b)),
					)
				: dado,
		) ?? "undefined"
	);
}

function igual(obtido: unknown, esperado: unknown, oQue: string): void {
	if (estavel(obtido) !== estavel(esperado))
		throw new Error(
			`${oQue}: esperado ${estavel(esperado)}, obtido ${estavel(obtido)}`,
		);
}

function feito(resultado: ResultadoDaOperacao, oQue: string): SessaoDeEscrita {
	if (resultado.resultado !== "feito")
		throw new Error(`${oQue}: recusado com ${estavel(resultado.falha)}`);
	return resultado.sessao;
}

function recusado(
	resultado: ResultadoDaOperacao,
	falha: unknown,
	oQue: string,
): void {
	if (resultado.resultado !== "recusado")
		throw new Error(`${oQue}: era para recusar com ${estavel(falha)}`);
	igual(resultado.falha, falha, oQue);
}

/** A faixa da primeira ocorrência do trecho no texto da sessão. */
function faixaDe(sessao: SessaoDeEscrita, trecho: string): Faixa {
	const inicio = sessao.estado.texto.indexOf(trecho);
	if (inicio === -1) throw new Error(`o texto da sessão não tem "${trecho}"`);
	return { inicio, fim: inicio + trecho.length };
}

const PONTO_ZERO: Faixa = { inicio: 0, fim: 0 };
const ana = { tipo: "pessoa", id: "ana_lima", atributos: { papel: "autora" } };
const PROCEDENCIA = {
	arquivo: "pareceres/dedicatoria.md",
	trecho: "A dedicatória acolhe quem chega.",
};

/**
 * Os casos do contrato, para a fábrica dada. Cada caso cria as próprias
 * sessões, com um modelo fictício de livro.
 */
export function casosDoContrato(fabrica: FabricaDeSessao): CasoDoContrato[] {
	const vazia = () => fabrica.criar(modeloDoLivro);
	const abrir = (marcado: string, modelo = modeloDoLivro) => {
		const aberta = fabrica.abrir(modelo, marcado);
		if (aberta.resultado !== "aberta")
			throw new Error(`abrir: recusada com ${estavel(aberta.falhas)}`);
		return aberta.sessao;
	};
	const escrita = (texto: string) =>
		feito(vazia().escrever(PONTO_ZERO, texto), "escrever");

	return [
		{
			nome: "a sessão nova não tem texto, tags nem partes, e a marcação dela é vazia",
			rodar() {
				const sessao = vazia();
				igual(
					sessao.estado,
					{
						texto: "",
						tags: [],
						partes: [],
						sugestoes: [],
						recusadas: [],
						duvidas: [],
						pareceres: [],
					},
					"estado",
				);
				igual(sessao.marcacao(), "", "marcação");
				igual(sessao.objetos(), [], "objetos");
			},
		},
		{
			nome: "a operação devolve a sessão seguinte e não altera a sessão em que foi chamada",
			rodar() {
				const antes = escrita("Escrito por Ana Lima.");
				const depois = feito(
					antes.marcar(faixaDe(antes, "Ana Lima"), ana),
					"marcar",
				);
				igual(antes.estado.tags, [], "tags de antes");
				igual(
					depois.estado.tags,
					[{ faixa: { inicio: 12, fim: 20 }, tag: ana }],
					"tags de depois",
				);
				igual(
					depois.marcacao(),
					'Escrito por :pessoa[Ana Lima]{#ana_lima papel="autora"}.',
					"marcação",
				);
			},
		},
		{
			nome: "escrever desloca as tags que vêm depois, alonga a tag em que acontece e desfaz a que pega pela metade",
			rodar() {
				let sessao = escrita("Ana Lima e Rui Paz.");
				sessao = feito(
					sessao.marcar(faixaDe(sessao, "Ana Lima"), ana),
					"marcar",
				);
				sessao = feito(
					sessao.marcar(faixaDe(sessao, "Rui Paz"), {
						tipo: "pessoa",
						id: "rui_paz",
						atributos: {},
					}),
					"marcar",
				);
				const comInicio = feito(sessao.escrever(PONTO_ZERO, "Por "), "inserir");
				igual(
					comInicio.estado.tags.map(({ faixa }) => faixa),
					[
						{ inicio: 4, fim: 12 },
						{ inicio: 15, fim: 22 },
					],
					"deslocadas",
				);
				const comMeio = feito(
					sessao.escrever({ inicio: 3, fim: 3 }, " Maria"),
					"inserir dentro",
				);
				igual(
					comMeio.estado.tags[0]?.faixa,
					{ inicio: 0, fim: 14 },
					"alongada",
				);
				const semPonta = feito(
					sessao.escrever({ inicio: 4, fim: 10 }, "L. "),
					"trocar pela metade",
				);
				igual(
					semPonta.estado.tags.map(({ tag }) => tag.id),
					["rui_paz"],
					"desfeita",
				);
			},
		},
		{
			nome: "recusa: faixa inválida",
			rodar() {
				const sessao = escrita("Ana Lima");
				for (const faixa of [
					{ inicio: 0, fim: 9 },
					{ inicio: -1, fim: 2 },
					{ inicio: 5, fim: 2 },
					{ inicio: 0.5, fim: 2 },
				]) {
					const falha = { falha: "faixa_invalida", faixa };
					recusado(sessao.escrever(faixa, "x"), falha, "escrever");
					recusado(sessao.marcar(faixa, ana), falha, "marcar");
					recusado(
						sessao.duvidar("É isso?", { alcance: "faixa", faixa }),
						falha,
						"duvidar",
					);
				}
				// a tag marca texto: a faixa vazia não serve
				recusado(
					sessao.marcar({ inicio: 3, fim: 3 }, ana),
					{ falha: "faixa_invalida", faixa: { inicio: 3, fim: 3 } },
					"marcar ponto",
				);
			},
		},
		{
			nome: "recusa: tag sobreposta",
			rodar() {
				let sessao = escrita("Escrito por Ana Lima.");
				sessao = feito(
					sessao.marcar(faixaDe(sessao, "Ana Lima"), ana),
					"marcar",
				);
				const sobre = { inicio: 12, fim: 20 };
				for (const faixa of [
					{ inicio: 12, fim: 20 },
					{ inicio: 8, fim: 15 },
					{ inicio: 16, fim: 21 },
					{ inicio: 14, fim: 16 },
				])
					recusado(
						sessao.marcar(faixa, { tipo: "data", id: "2020", atributos: {} }),
						{ falha: "tag_sobreposta", faixa, sobre },
						"marcar",
					);
			},
		},
		{
			nome: "recusa: objeto com outro tipo, e o tipo que dispensa objeto não disputa o id",
			rodar() {
				let sessao = escrita(
					"Ana Lima escreveu Ana Lima em 2020, ano de 2020.",
				);
				sessao = feito(
					sessao.marcar(faixaDe(sessao, "Ana Lima"), ana),
					"marcar",
				);
				recusado(
					sessao.marcar(
						{ inicio: 18, fim: 26 },
						{ tipo: "obra", id: "ana_lima", atributos: {} },
					),
					{
						falha: "objeto_com_outro_tipo",
						id: "ana_lima",
						tipo: "obra",
						declarado: "pessoa",
					},
					"marcar",
				);
				sessao = feito(
					sessao.marcar(faixaDe(sessao, "2020"), {
						tipo: "data",
						id: "2020",
						atributos: {},
					}),
					"marcar data",
				);
				feito(
					sessao.marcar(
						{ inicio: 43, fim: 47 },
						{ tipo: "desfecho", id: "2020", atributos: {} },
					),
					"marcar desfecho com o mesmo id",
				);
			},
		},
		{
			nome: "recusa: tag que o registro de tipos não aceita",
			rodar() {
				const sessao = escrita("Ana Lima");
				const faixa = { inicio: 0, fim: 8 };
				const recusadas: Tag[] = [
					{ tipo: "anexo", id: "a", atributos: {} },
					{ tipo: "pessoa", id: "ana_lima", atributos: { papel: "leitora" } },
					{ tipo: "pessoa", id: "ana_lima", atributos: { cor: "azul" } },
				];
				for (const tag of recusadas) {
					const resultado = sessao.marcar(faixa, tag);
					if (
						resultado.resultado !== "recusado" ||
						resultado.falha.falha !== "marcacao_recusada"
					)
						throw new Error(
							`marcar ${estavel(tag)}: era para recusar por marcacao_recusada`,
						);
				}
			},
		},
		{
			nome: "a ficha do objeto sai das tags que o citam, e de cada atributo vale a primeira citação",
			rodar() {
				let sessao = escrita(
					"Ana Lima, a senhora Ana Lima, e Ana de novo, em 2020.",
				);
				sessao = feito(
					sessao.marcar({ inicio: 0, fim: 8 }, ana),
					"primeira citação",
				);
				sessao = feito(
					sessao.marcar(
						{ inicio: 20, fim: 28 },
						{
							tipo: "pessoa",
							id: "ana_lima",
							atributos: { papel: "editora", tratamento: "senhora" },
						},
					),
					"segunda citação",
				);
				sessao = feito(
					sessao.marcar(faixaDe(sessao, "2020"), {
						tipo: "data",
						id: "2020",
						atributos: {},
					}),
					"data",
				);
				igual(
					sessao.objetos(),
					[
						{
							tipo: "pessoa",
							id: "ana_lima",
							ficha: { papel: "autora", tratamento: "senhora" },
							citacoes: [
								{ inicio: 0, fim: 8 },
								{ inicio: 20, fim: 28 },
							],
						},
					],
					"objetos",
				);
			},
		},
		{
			nome: "sugestão aceita marca a faixa; sugestão recusada não volta na mesma faixa",
			rodar() {
				let sessao = escrita("Escrito por Ana Lima em 2020.");
				const daAna = faixaDe(sessao, "Ana Lima");
				const doAno = faixaDe(sessao, "2020");
				const data = { tipo: "data", id: "2020", atributos: {} };
				sessao = feito(sessao.sugerir(daAna, ana), "sugerir");
				sessao = feito(sessao.sugerir(doAno, data), "sugerir");
				igual(
					sessao.estado.sugestoes,
					[
						{ id: "s1", faixa: daAna, tag: ana },
						{ id: "s2", faixa: doAno, tag: data },
					],
					"sugestões",
				);
				igual(sessao.estado.tags, [], "sugerir não marca");
				sessao = feito(sessao.aceitar("s1"), "aceitar");
				igual(sessao.estado.tags, [{ faixa: daAna, tag: ana }], "aceita");
				sessao = feito(sessao.recusar("s2"), "recusar");
				igual(sessao.estado.sugestoes, [], "nenhuma pendente");
				igual(
					sessao.estado.recusadas,
					[{ faixa: doAno, tipo: "data" }],
					"recusadas",
				);
				recusado(
					sessao.sugerir(doAno, data),
					{ falha: "sugestao_ja_recusada", faixa: doAno, tipo: "data" },
					"sugerir de novo",
				);
				// a recusa acompanha o texto
				const deslocada = feito(sessao.escrever(PONTO_ZERO, "Foi "), "inserir");
				const novaFaixa = faixaDe(deslocada, "2020");
				recusado(
					deslocada.sugerir(novaFaixa, data),
					{ falha: "sugestao_ja_recusada", faixa: novaFaixa, tipo: "data" },
					"sugerir depois de escrever",
				);
				// quem escreve ainda pode marcar a faixa
				feito(sessao.marcar(doAno, data), "marcar o que foi recusado");
				recusado(
					sessao.aceitar("s9"),
					{ falha: "sugestao_inexistente", id: "s9" },
					"aceitar",
				);
				recusado(
					sessao.recusar("s2"),
					{ falha: "sugestao_inexistente", id: "s2" },
					"recusar",
				);
			},
		},
		{
			nome: "dúvida registrada e respondida; recusa: dúvida inexistente",
			rodar() {
				let sessao = escrita("Escrito em 2020.");
				const doAno = faixaDe(sessao, "2020");
				sessao = feito(
					sessao.duvidar("O ano é o da primeira edição?", {
						alcance: "faixa",
						faixa: doAno,
					}),
					"duvidar",
				);
				sessao = feito(
					sessao.duvidar("Falta o nome da editora?", { alcance: "documento" }),
					"duvidar",
				);
				recusado(
					sessao.responder("d7", "Sim."),
					{ falha: "duvida_inexistente", id: "d7" },
					"responder",
				);
				sessao = feito(sessao.responder("d1", "É o da primeira."), "responder");
				igual(
					sessao.estado.duvidas,
					[
						{
							id: "d1",
							pergunta: "O ano é o da primeira edição?",
							sobre: { alcance: "faixa", faixa: doAno },
							estado: "respondida",
							resposta: "É o da primeira.",
						},
						{
							id: "d2",
							pergunta: "Falta o nome da editora?",
							sobre: { alcance: "documento" },
							estado: "aberta",
						},
					],
					"dúvidas",
				);
				recusado(
					sessao.responder("d1", "De novo."),
					{ falha: "duvida_ja_respondida", id: "d1" },
					"responder duas vezes",
				);
			},
		},
		{
			nome: "desfazer volta ao estado anterior e refazer ao seguinte; operação nova apaga o refazer",
			rodar() {
				const primeira = vazia();
				recusado(primeira.desfazer(), { falha: "nada_a_desfazer" }, "desfazer");
				const segunda = feito(
					primeira.escrever(PONTO_ZERO, "Ana Lima"),
					"escrever",
				);
				const terceira = feito(
					segunda.marcar({ inicio: 0, fim: 8 }, ana),
					"marcar",
				);
				recusado(terceira.refazer(), { falha: "nada_a_refazer" }, "refazer");
				const desfeita = feito(terceira.desfazer(), "desfazer");
				igual(desfeita.estado, segunda.estado, "estado anterior");
				const desfeitaDeNovo = feito(desfeita.desfazer(), "desfazer");
				igual(desfeitaDeNovo.estado, primeira.estado, "estado inicial");
				const refeita = feito(
					feito(desfeitaDeNovo.refazer(), "refazer").refazer(),
					"refazer",
				);
				igual(refeita.estado, terceira.estado, "estado seguinte");
				const outra = feito(desfeita.escrever(PONTO_ZERO, "Por "), "escrever");
				recusado(outra.refazer(), { falha: "nada_a_refazer" }, "refazer");
				// a operação recusada não entra no histórico
				recusado(
					segunda.marcar({ inicio: 0, fim: 99 }, ana),
					{ falha: "faixa_invalida", faixa: { inicio: 0, fim: 99 } },
					"marcar",
				);
				igual(
					feito(segunda.desfazer(), "desfazer").estado,
					primeira.estado,
					"histórico",
				);
			},
		},
		{
			nome: "as partes vêm do modelo e do texto; a do modelo que falta no texto não cumpre",
			rodar() {
				let sessao = escrita("Escrito por Ana Lima em 2020. Ana chega.");
				sessao = feito(
					sessao.envolver(
						{ inicio: 0, fim: 29 },
						{
							tipo: "prefacio",
							id: "prefacio",
							atributos: {},
							declarada: "no_modelo",
						},
					),
					"envolver com parte do modelo",
				);
				sessao = feito(
					sessao.envolver(
						{ inicio: 30, fim: 40 },
						{
							tipo: "capitulo",
							id: "c1",
							atributos: { numero: "1" },
							declarada: "no_texto",
							parte: intencaoDoCapitulo(),
						},
					),
					"envolver com parte do texto",
				);
				igual(
					sessao
						.conferir()
						.map(({ parte, declarada, resultado }) => [
							parte.id,
							declarada,
							resultado.estado,
						]),
					[
						["prefacio", "no_modelo", "nao_cumprida"],
						["c1", "no_texto", "cumprida"],
						["dedicatoria", "no_modelo", "nao_cumprida"],
					],
					"conferência",
				);
				igual(
					sessao.conferir().at(-1),
					{
						parte: { tipo: "dedicatoria", id: "dedicatoria" },
						declarada: "no_modelo",
						resultado: {
							estado: "nao_cumprida",
							descumprimentos: [{ descumprimento: "ausente" }],
						},
						impedeAProntidao: true,
					},
					"parte ausente",
				);
				recusado(
					sessao.envolver(PONTO_ZERO, {
						tipo: "capitulo",
						id: "c1",
						atributos: {},
						declarada: "no_texto",
						parte: intencaoDoCapitulo(),
					}),
					{ falha: "parte_repetida", parte: { tipo: "capitulo", id: "c1" } },
					"parte repetida",
				);
				recusado(
					sessao.envolver(PONTO_ZERO, {
						tipo: "capitulo",
						id: "c2",
						atributos: {},
						declarada: "no_modelo",
					}),
					{
						falha: "parte_fora_do_modelo",
						parte: { tipo: "capitulo", id: "c2" },
					},
					"parte fora do modelo",
				);
				recusado(
					sessao.envolver(PONTO_ZERO, {
						tipo: "dedicatoria",
						id: "dedicatoria",
						atributos: {},
						declarada: "no_texto",
						parte: intencaoDoCapitulo(),
					}),
					{
						falha: "parte_ja_declarada_no_modelo",
						parte: { tipo: "dedicatoria", id: "dedicatoria" },
					},
					"parte já declarada no modelo",
				);
				recusado(
					sessao.envolver(
						{ inicio: 20, fim: 35 },
						{
							tipo: "capitulo",
							id: "c3",
							atributos: {},
							declarada: "no_texto",
							parte: intencaoDoCapitulo(),
						},
					),
					{
						falha: "faixa_cruza_parte",
						faixa: { inicio: 20, fim: 35 },
						parte: { tipo: "prefacio", id: "prefacio" },
					},
					"parte pela metade",
				);
			},
		},
		{
			nome: "intenção funcional é conferida contra as tags do texto, sem avaliador",
			rodar() {
				let sessao = escrita("Escrito por Ana Lima em 2020.");
				sessao = feito(
					sessao.envolver(
						{ inicio: 0, fim: 29 },
						{
							tipo: "prefacio",
							id: "prefacio",
							atributos: {},
							declarada: "no_modelo",
						},
					),
					"envolver",
				);
				igual(
					sessao.conferir()[0]?.resultado,
					{
						estado: "nao_cumprida",
						descumprimentos: [
							{
								descumprimento: "falta",
								informacao: {
									alcance: "atributo",
									tipo: "pessoa",
									atributo: "papel",
								},
							},
							{
								descumprimento: "falta",
								informacao: { alcance: "tipo", tipo: "data" },
							},
						],
					},
					"sem tags",
				);
				// a pessoa sem o atributo prometido não cumpre
				const semPapel = feito(
					sessao.marcar(faixaDe(sessao, "Ana Lima"), {
						tipo: "pessoa",
						id: "ana_lima",
						atributos: {},
					}),
					"marcar sem papel",
				);
				igual(
					semPapel.conferir()[0]?.resultado.estado,
					"nao_cumprida",
					"sem o atributo",
				);
				sessao = feito(
					sessao.marcar(faixaDe(sessao, "Ana Lima"), ana),
					"marcar",
				);
				sessao = feito(
					sessao.marcar(faixaDe(sessao, "2020"), {
						tipo: "data",
						id: "2020",
						atributos: {},
					}),
					"marcar",
				);
				igual(
					sessao.conferir()[0],
					{
						parte: { tipo: "prefacio", id: "prefacio" },
						declarada: "no_modelo",
						resultado: { estado: "cumprida" },
						impedeAProntidao: false,
					},
					"com as tags",
				);
				// o vedado que aparece descumpre
				const comDesfecho = feito(
					sessao.marcar(faixaDe(sessao, "Escrito"), {
						tipo: "desfecho",
						id: "final",
						atributos: {},
					}),
					"marcar o vedado",
				);
				igual(
					comDesfecho.conferir()[0]?.resultado,
					{
						estado: "nao_cumprida",
						descumprimentos: [
							{
								descumprimento: "excede",
								informacao: { alcance: "tipo", tipo: "desfecho" },
							},
						],
					},
					"vedado",
				);
				recusado(
					sessao.registrarParecer({
						parte: { tipo: "prefacio", id: "prefacio" },
						parecer: "cumpre",
						justificativa: "Está claro.",
						procedencia: PROCEDENCIA,
					}),
					{
						falha: "parecer_de_parte_funcional",
						parte: { tipo: "prefacio", id: "prefacio" },
					},
					"parecer de parte funcional",
				);
			},
		},
		{
			nome: "intenção persuasiva fica a confirmar até o parecer, guardado com a procedência",
			rodar() {
				let sessao = abrir(LIVRO);
				const dedicatoria = { tipo: "dedicatoria", id: "dedicatoria" };
				const daDedicatoria = () =>
					sessao.conferir().find(({ parte }) => parte.id === "dedicatoria");
				igual(daDedicatoria()?.resultado.estado, "a_confirmar", "sem parecer");
				igual(daDedicatoria()?.impedeAProntidao, false, "o parecer aconselha");
				igual(sessao.prontidao(), { prontidao: "pronto" }, "prontidão");
				recusado(
					sessao.registrarParecer({
						parte: { tipo: "capitulo", id: "c9" },
						parecer: "cumpre",
						justificativa: "Acolhe.",
						procedencia: PROCEDENCIA,
					}),
					{
						falha: "parte_inexistente",
						parte: { tipo: "capitulo", id: "c9" },
					},
					"parecer de parte que não existe",
				);
				sessao = feito(
					sessao.registrarParecer({
						parte: dedicatoria,
						parecer: "cumpre",
						justificativa: "Acolhe.",
						procedencia: PROCEDENCIA,
					}),
					"registrar parecer",
				);
				igual(
					sessao.estado.pareceres,
					[
						{
							parte: dedicatoria,
							parecer: "cumpre",
							justificativa: "Acolhe.",
							procedencia: PROCEDENCIA,
							texto: "Para quem lê devagar.",
						},
					],
					"parecer guardado",
				);
				igual(
					daDedicatoria()?.resultado,
					{ estado: "cumprida" },
					"com parecer",
				);
				// o texto da parte muda: o parecer deixa de valer
				const mudada = feito(
					sessao.escrever(faixaDe(sessao, "devagar"), "depressa"),
					"escrever",
				);
				igual(
					mudada.conferir().find(({ parte }) => parte.id === "dedicatoria")
						?.resultado.estado,
					"a_confirmar",
					"depois de mudar o texto",
				);
				sessao = feito(
					sessao.registrarParecer({
						parte: dedicatoria,
						parecer: "nao_cumpre",
						justificativa: "É fria.",
						procedencia: PROCEDENCIA,
					}),
					"parecer contrário",
				);
				igual(
					daDedicatoria(),
					{
						parte: dedicatoria,
						declarada: "no_modelo",
						resultado: {
							estado: "nao_cumprida",
							descumprimentos: [
								{
									descumprimento: "parecer",
									justificativa: "É fria.",
									procedencia: PROCEDENCIA,
								},
							],
						},
						impedeAProntidao: false,
					},
					"parecer contrário aconselha",
				);
			},
		},
		{
			nome: "a prontidão: a funcional por cumprir impede sempre; a persuasiva, só se o modelo disser",
			rodar() {
				igual(abrir(LIVRO).prontidao(), { prontidao: "pronto" }, "pronto");
				const queImpede = { ...modeloDoLivro, parecer: "impede" } as const;
				const aConfirmar = abrir(LIVRO, queImpede).prontidao();
				igual(
					aConfirmar.prontidao === "pendente"
						? aConfirmar.impedem.map(({ parte }) => parte.id)
						: aConfirmar,
					["dedicatoria"],
					"o modelo diz que o parecer impede",
				);
				const semData = abrir(
					':::prefacio{#prefacio}\nEscrito por :pessoa[Ana Lima]{#ana_lima papel="autora"}.\n:::',
				).prontidao();
				igual(
					semData.prontidao === "pendente"
						? semData.impedem.map(({ parte }) => parte.id)
						: semData,
					["prefacio", "dedicatoria"],
					"promessa por cumprir e parte ausente",
				);
			},
		},
		{
			nome: "parte dentro de parte: a conferência de cada uma olha só a promessa dela, e a vedação desce",
			rodar() {
				const promete = (tipo: string) =>
					intencaoDoCapitulo({ informacao: [{ alcance: "tipo", tipo }] });
				let sessao = escrita("Ana Lima chega em 2020. Tudo acaba bem.");
				sessao = feito(
					sessao.marcar(faixaDe(sessao, "Ana Lima"), ana),
					"marcar",
				);
				sessao = feito(
					sessao.marcar(faixaDe(sessao, "2020"), {
						tipo: "data",
						id: "2020",
						atributos: {},
					}),
					"marcar",
				);
				sessao = feito(
					sessao.envolver(
						{ inicio: 0, fim: 39 },
						{
							tipo: "capitulo",
							id: "c1",
							atributos: {},
							declarada: "no_texto",
							parte: intencaoDoCapitulo({
								informacao: [{ alcance: "tipo", tipo: "pessoa" }],
								informacaoVedada: [{ alcance: "tipo", tipo: "desfecho" }],
							}),
						},
					),
					"envolver de fora",
				);
				sessao = feito(
					sessao.envolver(
						{ inicio: 9, fim: 39 },
						{
							tipo: "capitulo",
							id: "c1_1",
							atributos: {},
							declarada: "no_texto",
							parte: promete("data"),
						},
					),
					"envolver de dentro",
				);
				sessao = feito(
					sessao.envolver(
						{ inicio: 24, fim: 39 },
						{
							tipo: "capitulo",
							id: "c1_1_1",
							atributos: {},
							declarada: "no_texto",
							parte: promete("obra"),
						},
					),
					"envolver mais dentro",
				);
				const resumo = (dada: SessaoDeEscrita) =>
					dada
						.conferir()
						.slice(0, 3)
						.map(({ parte, resultado }) => [
							parte.id,
							resultado.estado === "nao_cumprida"
								? resultado.descumprimentos.map((item) =>
										"informacao" in item
											? `${item.descumprimento} ${item.informacao.tipo}`
											: item.descumprimento,
									)
								: resultado.estado,
						]);
				// a de fora cumpre com a pessoa, embora a de dentro não tenha a obra;
				// a do meio cumpre com a data, que está nela, e não responde pela pessoa
				igual(
					resumo(sessao),
					[
						["c1", "cumprida"],
						["c1_1", "cumprida"],
						["c1_1_1", ["falta obra"]],
					],
					"cada uma pela promessa dela",
				);
				// o vedado da parte de fora vale nas de dentro
				const comDesfecho = feito(
					sessao.marcar(faixaDe(sessao, "acaba bem"), {
						tipo: "desfecho",
						id: "final",
						atributos: {},
					}),
					"marcar o vedado",
				);
				igual(
					resumo(comDesfecho),
					[
						["c1", ["excede desfecho"]],
						["c1_1", ["excede desfecho"]],
						["c1_1_1", ["falta obra", "excede desfecho"]],
					],
					"a vedação desce",
				);
			},
		},
		{
			nome: "o contexto no cursor leva a pilha inteira, os objetos, o que falta e o vedado",
			rodar() {
				const sessao =
					abrir(`::::capitulo{#c1 natureza="funcional" motivacao="A história precisa andar." proposito="Apresentar quem aparece." acao="Reconhecer as pessoas." criterio="Cada pessoa está marcada." promete="pessoa data" veda="desfecho"}
Chega :pessoa[Ana Lima]{#ana_lima papel="autora"}.

:::capitulo{#c1_1 natureza="persuasiva" motivacao="A cena pede pausa." sentimento="Calma." acao="Ler devagar." promete="obra" veda="pessoa.tratamento"}
Ela abre o livro.
:::
::::

Fim.`);
				const dentro = sessao.contextoEm(sessao.estado.texto.indexOf("abre"));
				igual(
					dentro.pilha.map(({ id, declarada, parte }) => [
						id,
						declarada,
						parte.intencao.natureza,
					]),
					[
						["c1", "no_texto", "funcional"],
						["c1_1", "no_texto", "persuasiva"],
					],
					"pilha, da mais ampla à mais interna",
				);
				igual(
					dentro.falta,
					[{ alcance: "tipo", tipo: "obra" }],
					"o que a parte atual ainda não cumpriu",
				);
				igual(
					dentro.vedado,
					[
						{ alcance: "tipo", tipo: "desfecho" },
						{ alcance: "atributo", tipo: "pessoa", atributo: "tratamento" },
					],
					"o vedado soma",
				);
				igual(
					dentro.objetos.map(({ tipo, id, ficha }) => ({ tipo, id, ficha })),
					[{ tipo: "pessoa", id: "ana_lima", ficha: { papel: "autora" } }],
					"objetos declarados",
				);
				const naDeFora = sessao.contextoEm(2);
				igual(
					naDeFora.pilha.map(({ id }) => id),
					["c1"],
					"pilha na parte de fora",
				);
				igual(
					naDeFora.falta,
					[{ alcance: "tipo", tipo: "data" }],
					"o que falta na parte de fora",
				);
				const fora = sessao.contextoEm(sessao.estado.texto.length);
				igual(
					{ pilha: fora.pilha, falta: fora.falta, vedado: fora.vedado },
					{ pilha: [], falta: [], vedado: [] },
					"fora de qualquer parte",
				);
				igual(
					sessao.contextoEm(9999).posicao,
					sessao.estado.texto.length,
					"posição além do texto",
				);
			},
		},
		{
			nome: "escrever dentro da parte a alonga; a faixa que pega a parte pela metade é recusada",
			rodar() {
				const sessao = abrir(LIVRO);
				const [prefacio, dedicatoria] = sessao.estado.partes;
				if (prefacio === undefined || dedicatoria === undefined)
					throw new Error("o livro aberto não tem as duas partes");
				igual(
					prefacio.faixa.fim,
					dedicatoria.faixa.inicio,
					"as partes se encostam",
				);
				const noFim = feito(
					sessao.escrever(
						{ inicio: prefacio.faixa.fim, fim: prefacio.faixa.fim },
						" Fim.",
					),
					"inserir na borda",
				);
				igual(
					noFim.estado.partes.map(({ id, faixa }) => [id, faixa]),
					[
						["prefacio", { inicio: 0, fim: prefacio.faixa.fim + 5 }],
						[
							"dedicatoria",
							{
								inicio: dedicatoria.faixa.inicio + 5,
								fim: dedicatoria.faixa.fim + 5,
							},
						],
					],
					"a borda é da parte que termina ali",
				);
				const pelaMetade = {
					inicio: prefacio.faixa.fim - 3,
					fim: prefacio.faixa.fim + 3,
				};
				recusado(
					sessao.escrever(pelaMetade, "x"),
					{
						falha: "faixa_cruza_parte",
						faixa: pelaMetade,
						parte: { tipo: "prefacio", id: "prefacio" },
					},
					"escrever pela metade",
				);
				// sem tag no caminho: o ponto final do prefácio e o começo da dedicatória
				const naBorda = {
					inicio: prefacio.faixa.fim - 1,
					fim: prefacio.faixa.fim + 3,
				};
				recusado(
					sessao.marcar(naBorda, ana),
					{
						falha: "faixa_cruza_parte",
						faixa: naBorda,
						parte: { tipo: "prefacio", id: "prefacio" },
					},
					"marcar pela metade",
				);
			},
		},
		{
			nome: "ida e volta com a marcação, sem perda: o texto aberto volta na forma canônica, e reabrir devolve o mesmo estado",
			rodar() {
				const escritoAMao = `Nota da edição.

  :::prefacio{#prefacio}

Escrito por :pessoa[Ana Lima]{papel=autora #ana_lima} em :data[2020]{#2020}.
  :::
::::capitulo{#c1 numero=1 natureza=funcional motivacao="A história precisa andar." proposito="Apresentar quem aparece." acao="Reconhecer as pessoas." criterio="Cada pessoa está marcada." promete="pessoa.papel data" veda=desfecho precondicao="O livro tem mais de um capítulo."}
:::capitulo{#c1_1 natureza=persuasiva motivacao="A cena pede pausa." sentimento="Calma." acao="Ler devagar."}
:::
Chega :pessoa[Ana]{#ana_lima tratamento="senhora"}.
::::`;
				const canonico = `Nota da edição.

:::prefacio{#prefacio}
Escrito por :pessoa[Ana Lima]{#ana_lima papel="autora"} em :data[2020]{#2020}.
:::

::::capitulo{#c1 acao="Reconhecer as pessoas." criterio="Cada pessoa está marcada." motivacao="A história precisa andar." natureza="funcional" numero="1" precondicao="O livro tem mais de um capítulo." promete="pessoa.papel data" proposito="Apresentar quem aparece." veda="desfecho"}
:::capitulo{#c1_1 acao="Ler devagar." motivacao="A cena pede pausa." natureza="persuasiva" sentimento="Calma."}
:::

Chega :pessoa[Ana]{#ana_lima tratamento="senhora"}.
::::`;
				const sessao = abrir(escritoAMao);
				igual(sessao.marcacao(), canonico, "forma canônica");
				igual(abrir(canonico).estado, sessao.estado, "reabrir");
				igual(
					sessao.estado.texto,
					"Nota da edição.Escrito por Ana Lima em 2020.Chega Ana.",
					"texto corrido",
				);
				const capitulo = sessao.estado.partes[1];
				igual(
					capitulo?.declarada === "no_texto"
						? {
								atributos: capitulo.atributos,
								parte: capitulo.parte,
								dentro: capitulo.partes.map(({ id, faixa }) => [id, faixa]),
							}
						: capitulo,
					{
						atributos: { numero: "1" },
						parte: {
							motivacao: "A história precisa andar.",
							intencao: {
								natureza: "funcional",
								proposito: "Apresentar quem aparece.",
								acao: "Reconhecer as pessoas.",
								criterioDeSucesso: "Cada pessoa está marcada.",
							},
							informacao: [
								{ alcance: "atributo", tipo: "pessoa", atributo: "papel" },
								{ alcance: "tipo", tipo: "data" },
							],
							informacaoVedada: [{ alcance: "tipo", tipo: "desfecho" }],
							precondicao: "exigida",
							fatoExterno: "O livro tem mais de um capítulo.",
						},
						dentro: [["c1_1", { inicio: 44, fim: 44 }]],
					},
					"a intenção declarada no texto",
				);
				// o que a sessão constrói também volta igual
				let construida = escrita("Para quem lê devagar. Ana chega.");
				construida = feito(
					construida.envolver(
						{ inicio: 0, fim: 21 },
						{
							tipo: "dedicatoria",
							id: "dedicatoria",
							atributos: {},
							declarada: "no_modelo",
						},
					),
					"envolver",
				);
				construida = feito(
					construida.envolver(
						{ inicio: 21, fim: 21 },
						{
							tipo: "capitulo",
							id: "c0",
							atributos: {},
							declarada: "no_texto",
							parte: intencaoDoCapitulo(),
						},
					),
					"envolver parte vazia",
				);
				igual(
					abrir(construida.marcacao()).estado,
					construida.estado,
					"sessão construída",
				);
			},
		},
		{
			nome: "abrir recusa o texto que não forma documento, com todas as falhas",
			rodar() {
				const falhasDe = (marcado: string) => {
					const aberta = fabrica.abrir(modeloDoLivro, marcado);
					if (aberta.resultado !== "recusada")
						throw new Error(`abrir ${estavel(marcado)}: era para recusar`);
					return aberta.falhas.map((falha) =>
						falha.falha === "intencao_recusada"
							? [falha.falha, ...falha.falhas.map((dada) => estavel(dada))]
							: [falha.falha],
					);
				};
				igual(
					falhasDe(":::anexo{#a}\n:::"),
					[["marcacao_recusada"]],
					"marcação",
				);
				igual(
					falhasDe("A :pessoa{#ana_lima} chega."),
					[["tag_sem_texto"]],
					"tag sem rótulo",
				);
				igual(
					falhasDe(":pessoa[Ana]{#ana_lima} e :obra[Ana]{#ana_lima}"),
					[["objeto_com_outro_tipo"]],
					"objeto com outro tipo",
				);
				igual(
					falhasDe(":::capitulo{#c1}\n:::"),
					[["parte_sem_intencao"]],
					"parte sem intenção",
				);
				igual(
					falhasDe(
						":::prefacio{#prefacio}\n:::\n:::capitulo{#prefacio numero=1}\n:::\n:::prefacio{#prefacio}\n:::",
					),
					[["parte_sem_intencao"], ["parte_repetida"]],
					"parte repetida",
				);
				igual(
					falhasDe(
						':::capitulo{#c1 natureza=persuasiva acao="Ler." criterio="Leu." promete="pessoa.idade anexo"}\n:::',
					),
					[
						[
							"intencao_recusada",
							estavel({ falha: "atributo_ausente", atributo: "motivacao" }),
							estavel({ falha: "atributo_ausente", atributo: "sentimento" }),
							estavel({
								falha: "atributo_sem_cabimento",
								atributo: "criterio",
							}),
							estavel({
								falha: "informacao_fora_do_registro",
								atributo: "promete",
								valor: "pessoa.idade",
							}),
							estavel({
								falha: "informacao_fora_do_registro",
								atributo: "promete",
								valor: "anexo",
							}),
						],
					],
					"intenção recusada",
				);
			},
		},
	];
}
