/**
 * A sessão de escrita deste pacote: o texto, as tags e as partes por faixa, as
 * sugestões, as dúvidas e os pareceres, com desfazer e refazer.
 *
 * A sessão é um valor. Cada operação confere o pedido contra o estado e o
 * modelo e devolve a sessão seguinte, ou a falha. O desfazer guarda o estado
 * inteiro de cada passo.
 */
import type { Tag } from "@prisma-intent/core";
import { escreverMarcacao, lerMarcacao } from "@prisma-intent/tags";
import {
	conferirEstado,
	contextoDoEstado,
	intencaoDe,
	prontidaoDoEstado,
} from "./conferencia.ts";
import {
	chaveDe,
	ESTADO_VAZIO,
	estadoDaMarcacao,
	marcacaoDoEstado,
	mesmaParte,
	objetosDoEstado,
	parteDoModelo,
	tipoJaDeclarado,
} from "./documento.ts";
import type {
	EstadoDaSessao,
	FabricaDeSessao,
	Faixa,
	FalhaDaSessao,
	ModeloDoDocumento,
	ParteAEnvolver,
	ParteNaFaixa,
	ResultadoDaAbertura,
	ResultadoDaOperacao,
	SessaoDeEscrita,
} from "./escrita.types.ts";
import {
	cabe,
	contem,
	iguais,
	partesDepoisDaTroca,
	separadas,
	sobrepoe,
	todasAsPartes,
	trechoDepoisDaTroca,
	vazia,
} from "./faixas.ts";
import { atributosDaParte } from "./intencao.ts";

/** O que a sessão guarda além do estado: os passos de antes e os desfeitos. */
interface Historico {
	passado: readonly EstadoDaSessao[];
	futuro: readonly EstadoDaSessao[];
}

type Passo = EstadoDaSessao | FalhaDaSessao;
const recusou = (passo: Passo): passo is FalhaDaSessao => "falha" in passo;

/** O número do próximo id com o prefixo: um a mais que o maior já usado. */
const proximoId = (prefixo: string, usados: readonly { id: string }[]) =>
	`${prefixo}${Math.max(0, ...usados.map(({ id }) => Number(id.slice(prefixo.length)) || 0)) + 1}`;

/** A tag passa no registro de tipos? Conferida por quem lê a marcação. */
function conferirTag(
	modelo: ModeloDoDocumento,
	tag: Tag,
): FalhaDaSessao | undefined {
	let marcado: string;
	try {
		marcado = escreverMarcacao([{ ...tag, rotulo: "x" }]);
	} catch (erro) {
		return { falha: "sem_escrita", motivo: (erro as Error).message };
	}
	const lido = lerMarcacao(marcado, modelo.tipos);
	return lido.resultado === "recusado"
		? { falha: "marcacao_recusada", falhas: lido.falhas }
		: undefined;
}

/** A parte passa no registro de partes? Conferida do mesmo modo. */
function conferirParte(
	modelo: ModeloDoDocumento,
	parte: ParteAEnvolver,
): FalhaDaSessao | undefined {
	let marcado: string;
	try {
		marcado = escreverMarcacao([
			{
				tipo: parte.tipo,
				id: parte.id,
				atributos:
					parte.declarada === "no_texto"
						? { ...parte.atributos, ...atributosDaParte(parte.parte) }
						: parte.atributos,
				conteudo: [],
			},
		]);
	} catch (erro) {
		return { falha: "sem_escrita", motivo: (erro as Error).message };
	}
	const lido = lerMarcacao(marcado, modelo.tipos, modelo.tiposDeParte);
	return lido.resultado === "recusado"
		? { falha: "marcacao_recusada", falhas: lido.falhas }
		: undefined;
}

function escrever(estado: EstadoDaSessao, faixa: Faixa, texto: string): Passo {
	if (!cabe(faixa, estado.texto.length))
		return { falha: "faixa_invalida", faixa };
	const troca = { faixa, diferenca: texto.length - (faixa.fim - faixa.inicio) };
	const partes = partesDepoisDaTroca(estado.partes, troca);
	if (!Array.isArray(partes))
		return { falha: "faixa_cruza_parte", faixa, parte: chaveDe(partes.cruza) };
	const mover = <T extends { faixa: Faixa }>(lista: readonly T[]): T[] =>
		lista.flatMap((item) => {
			const nova = trechoDepoisDaTroca(item.faixa, troca);
			return nova === "desfeito" ? [] : [{ ...item, faixa: nova }];
		});
	return {
		...estado,
		texto:
			estado.texto.slice(0, faixa.inicio) +
			texto +
			estado.texto.slice(faixa.fim),
		tags: mover(estado.tags),
		partes,
		sugestoes: mover(estado.sugestoes),
		recusadas: mover(estado.recusadas),
		duvidas: estado.duvidas.map((duvida) => {
			if (duvida.sobre.alcance === "documento") return duvida;
			const nova = trechoDepoisDaTroca(duvida.sobre.faixa, troca);
			return {
				...duvida,
				sobre:
					nova === "desfeito"
						? { alcance: "documento" }
						: { alcance: "faixa", faixa: nova },
			};
		}),
	};
}

/** O que impede uma tag na faixa, sem olhar as sugestões. */
function impedimentoDaTag(
	modelo: ModeloDoDocumento,
	estado: EstadoDaSessao,
	faixa: Faixa,
	tag: Tag,
): FalhaDaSessao | undefined {
	if (!cabe(faixa, estado.texto.length) || vazia(faixa))
		return { falha: "faixa_invalida", faixa };
	const sobre = estado.tags.find((outra) => sobrepoe(outra.faixa, faixa));
	if (sobre !== undefined)
		return { falha: "tag_sobreposta", faixa, sobre: sobre.faixa };
	const cruzada = todasAsPartes(estado.partes).find(
		(parte) => !contem(parte.faixa, faixa) && !separadas(parte.faixa, faixa),
	);
	if (cruzada !== undefined)
		return { falha: "faixa_cruza_parte", faixa, parte: chaveDe(cruzada) };
	const recusada = conferirTag(modelo, tag);
	if (recusada !== undefined) return recusada;
	const declarado = tipoJaDeclarado(modelo, estado.tags, tag);
	if (declarado !== undefined)
		return {
			falha: "objeto_com_outro_tipo",
			id: tag.id,
			tipo: tag.tipo,
			declarado,
		};
	return undefined;
}

function marcar(
	modelo: ModeloDoDocumento,
	estado: EstadoDaSessao,
	faixa: Faixa,
	tag: Tag,
): Passo {
	const impedimento = impedimentoDaTag(modelo, estado, faixa, tag);
	if (impedimento !== undefined) return impedimento;
	return {
		...estado,
		tags: [...estado.tags, { faixa, tag }].sort(
			(a, b) => a.faixa.inicio - b.faixa.inicio,
		),
		sugestoes: estado.sugestoes.filter(
			(sugestao) => !sobrepoe(sugestao.faixa, faixa),
		),
	};
}

/** Põe a parte nova na árvore, ou diz a parte que ela pegaria pela metade. */
function acomodar(
	partes: readonly ParteNaFaixa[],
	nova: ParteNaFaixa,
): ParteNaFaixa[] | { cruza: ParteNaFaixa } {
	const queEnvolve = partes.find(
		(parte) =>
			contem(parte.faixa, nova.faixa) && !iguais(parte.faixa, nova.faixa),
	);
	if (queEnvolve !== undefined) {
		const dentro = acomodar(queEnvolve.partes, nova);
		if (!Array.isArray(dentro)) return dentro;
		return partes.map((parte) =>
			parte === queEnvolve ? { ...parte, partes: dentro } : parte,
		);
	}
	const cruzada = partes.find(
		(parte) =>
			sobrepoe(parte.faixa, nova.faixa) && !contem(nova.faixa, parte.faixa),
	);
	if (cruzada !== undefined) return { cruza: cruzada };
	const envolvidas = vazia(nova.faixa)
		? []
		: partes.filter((parte) => contem(nova.faixa, parte.faixa));
	const antes = partes.filter(
		(parte) =>
			!envolvidas.includes(parte) && parte.faixa.inicio < nova.faixa.inicio,
	);
	const depois = partes.filter(
		(parte) => !envolvidas.includes(parte) && !antes.includes(parte),
	);
	return [...antes, { ...nova, partes: envolvidas }, ...depois];
}

function envolver(
	modelo: ModeloDoDocumento,
	estado: EstadoDaSessao,
	faixa: Faixa,
	parte: ParteAEnvolver,
): Passo {
	if (!cabe(faixa, estado.texto.length))
		return { falha: "faixa_invalida", faixa };
	const chave = chaveDe(parte);
	if (todasAsPartes(estado.partes).some((outra) => mesmaParte(outra, chave)))
		return { falha: "parte_repetida", parte: chave };
	const noModelo = parteDoModelo(modelo, chave) !== undefined;
	if (parte.declarada === "no_modelo" && !noModelo)
		return { falha: "parte_fora_do_modelo", parte: chave };
	if (parte.declarada === "no_texto" && noModelo)
		return { falha: "parte_ja_declarada_no_modelo", parte: chave };
	const recusada = conferirParte(modelo, parte);
	if (recusada !== undefined) return recusada;
	const tag = estado.tags.find(
		(outra) => !contem(faixa, outra.faixa) && !separadas(outra.faixa, faixa),
	);
	if (tag !== undefined)
		return { falha: "faixa_cruza_tag", faixa, tag: tag.faixa };
	const partes = acomodar(estado.partes, { ...parte, faixa, partes: [] });
	if (!Array.isArray(partes))
		return { falha: "faixa_cruza_parte", faixa, parte: chaveDe(partes.cruza) };
	return { ...estado, partes };
}

function sugerir(
	modelo: ModeloDoDocumento,
	estado: EstadoDaSessao,
	faixa: Faixa,
	tag: Tag,
): Passo {
	const impedimento = impedimentoDaTag(modelo, estado, faixa, tag);
	if (impedimento !== undefined) return impedimento;
	if (
		estado.recusadas.some(
			(recusada) => iguais(recusada.faixa, faixa) && recusada.tipo === tag.tipo,
		)
	)
		return { falha: "sugestao_ja_recusada", faixa, tipo: tag.tipo };
	return {
		...estado,
		sugestoes: [
			...estado.sugestoes,
			{ id: proximoId("s", estado.sugestoes), faixa, tag },
		],
	};
}

function sessaoCom(
	modelo: ModeloDoDocumento,
	estado: EstadoDaSessao,
	historico: Historico,
): SessaoDeEscrita {
	/** O passo que deu certo entra no histórico; o refazer se perde. */
	const dar = (passo: Passo): ResultadoDaOperacao =>
		recusou(passo)
			? { resultado: "recusado", falha: passo }
			: {
					resultado: "feito",
					sessao: sessaoCom(modelo, passo, {
						passado: [...historico.passado, estado],
						futuro: [],
					}),
				};
	const sugestao = (id: string) =>
		estado.sugestoes.find((dada) => dada.id === id);

	return {
		modelo,
		estado,
		escrever: (faixa, texto) => dar(escrever(estado, faixa, texto)),
		marcar: (faixa, tag) => dar(marcar(modelo, estado, faixa, tag)),
		desmarcar: (faixa) =>
			dar(
				estado.tags.some((tag) => iguais(tag.faixa, faixa))
					? {
							...estado,
							tags: estado.tags.filter((tag) => !iguais(tag.faixa, faixa)),
						}
					: { falha: "tag_inexistente", faixa },
			),
		envolver: (faixa, parte) => dar(envolver(modelo, estado, faixa, parte)),
		sugerir: (faixa, tag) => dar(sugerir(modelo, estado, faixa, tag)),
		aceitar: (id) => {
			const aceita = sugestao(id);
			return dar(
				aceita === undefined
					? { falha: "sugestao_inexistente", id }
					: marcar(modelo, estado, aceita.faixa, aceita.tag),
			);
		},
		recusar: (id) => {
			const recusada = sugestao(id);
			return dar(
				recusada === undefined
					? { falha: "sugestao_inexistente", id }
					: {
							...estado,
							sugestoes: estado.sugestoes.filter((dada) => dada.id !== id),
							recusadas: [
								...estado.recusadas,
								{ faixa: recusada.faixa, tipo: recusada.tag.tipo },
							],
						},
			);
		},
		duvidar: (pergunta, sobre) =>
			dar(
				sobre.alcance === "faixa" && !cabe(sobre.faixa, estado.texto.length)
					? { falha: "faixa_invalida", faixa: sobre.faixa }
					: {
							...estado,
							duvidas: [
								...estado.duvidas,
								{
									id: proximoId("d", estado.duvidas),
									pergunta,
									sobre,
									estado: "aberta",
								},
							],
						},
			),
		responder: (id, resposta) => {
			const duvida = estado.duvidas.find((dada) => dada.id === id);
			if (duvida === undefined) return dar({ falha: "duvida_inexistente", id });
			if (duvida.estado === "respondida")
				return dar({ falha: "duvida_ja_respondida", id });
			return dar({
				...estado,
				duvidas: estado.duvidas.map((dada) =>
					dada.id === id
						? {
								id,
								pergunta: dada.pergunta,
								sobre: dada.sobre,
								estado: "respondida",
								resposta,
							}
						: dada,
				),
			});
		},
		registrarParecer: (parecer) => {
			const parte = todasAsPartes(estado.partes).find((dada) =>
				mesmaParte(dada, parecer.parte),
			);
			if (parte === undefined)
				return dar({ falha: "parte_inexistente", parte: parecer.parte });
			if (intencaoDe(modelo, parte)?.intencao.natureza !== "persuasiva")
				return dar({
					falha: "parecer_de_parte_funcional",
					parte: parecer.parte,
				});
			return dar({
				...estado,
				pareceres: [
					...estado.pareceres.filter(
						(dado) => !mesmaParte(dado.parte, parecer.parte),
					),
					{
						...parecer,
						texto: estado.texto.slice(parte.faixa.inicio, parte.faixa.fim),
					},
				],
			});
		},
		desfazer: () => {
			const anterior = historico.passado.at(-1);
			return anterior === undefined
				? { resultado: "recusado", falha: { falha: "nada_a_desfazer" } }
				: {
						resultado: "feito",
						sessao: sessaoCom(modelo, anterior, {
							passado: historico.passado.slice(0, -1),
							futuro: [estado, ...historico.futuro],
						}),
					};
		},
		refazer: () => {
			const [seguinte, ...futuro] = historico.futuro;
			return seguinte === undefined
				? { resultado: "recusado", falha: { falha: "nada_a_refazer" } }
				: {
						resultado: "feito",
						sessao: sessaoCom(modelo, seguinte, {
							passado: [...historico.passado, estado],
							futuro,
						}),
					};
		},
		objetos: () => objetosDoEstado(modelo, estado.tags),
		conferir: () => conferirEstado(modelo, estado),
		prontidao: () => prontidaoDoEstado(modelo, estado),
		contextoEm: (posicao) => contextoDoEstado(modelo, estado, posicao),
		marcacao: () => marcacaoDoEstado(estado),
	};
}

const SEM_HISTORICO: Historico = { passado: [], futuro: [] };

/**
 * Começa uma sessão sem texto.
 *
 * @example
 * const sessao = criarSessao(modelo);
 * const escrito = sessao.escrever({ inicio: 0, fim: 0 }, "Escrito por Ana Lima.");
 * if (escrito.resultado === "feito")
 *   escrito.sessao.marcar({ inicio: 12, fim: 20 },
 *     { tipo: "pessoa", id: "ana_lima", atributos: { papel: "autora" } });
 */
export function criarSessao(modelo: ModeloDoDocumento): SessaoDeEscrita {
	return sessaoCom(modelo, ESTADO_VAZIO, SEM_HISTORICO);
}

/**
 * Abre uma sessão a partir de um texto marcado, lido pelo
 * `@prisma-intent/tags` com os registros do modelo. `sessao.marcacao()`
 * devolve o mesmo texto, na forma canônica.
 */
export function abrirSessao(
	modelo: ModeloDoDocumento,
	marcado: string,
): ResultadoDaAbertura {
	const lido = estadoDaMarcacao(modelo, marcado);
	return lido.resultado === "recusado"
		? { resultado: "recusada", falhas: lido.falhas }
		: {
				resultado: "aberta",
				sessao: sessaoCom(modelo, lido.estado, SEM_HISTORICO),
			};
}

/** A fábrica deste pacote, para a suíte de contrato. */
export const fabricaDeSessao: FabricaDeSessao = {
	criar: criarSessao,
	abrir: abrirSessao,
};
