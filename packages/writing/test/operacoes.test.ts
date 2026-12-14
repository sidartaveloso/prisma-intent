/**
 * Operações em sequência, sorteadas (com semente fixa, para o teste repetir):
 * depois de cada uma que dá certo, o texto marcado da sessão reabre no mesmo
 * estado. É a ida e volta com o `@prisma-intent/tags`, sem perda, em qualquer
 * estado a que a sessão chega.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
	abrirSessao,
	criarSessao,
	type Faixa,
	type SessaoDeEscrita,
} from "../src/index.ts";
import { modelo } from "./livro.ts";

/** Gerador pseudoaleatório com semente (mulberry32). */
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

const PEDACOS = [
	"Ana Lima",
	" chega em ",
	"2020",
	". ",
	"\n",
	"\n\n",
	"  ",
	":::",
	":pessoa[x]{#a}",
	"\n:::capitulo{#c}\n",
	"ç",
];

function faixaSorteada(s: Sorteador, tamanho: number): Faixa {
	const inicio = s.inteiro(tamanho + 1);
	return {
		inicio,
		fim: inicio + s.inteiro(Math.min(12, tamanho - inicio) + 1),
	};
}

function operar(s: Sorteador, sessao: SessaoDeEscrita, passo: number) {
	const faixa = faixaSorteada(s, sessao.estado.texto.length);
	const sorte = s.proximo();
	if (sorte < 0.4) return sessao.escrever(faixa, s.um(["", ...PEDACOS]));
	if (sorte < 0.65)
		return sessao.marcar(
			faixa,
			s.proximo() < 0.5
				? {
						tipo: "pessoa",
						id: s.um(["ana_lima", "rui_paz"]),
						atributos: s.proximo() < 0.5 ? {} : { papel: "autora" },
					}
				: { tipo: "data", id: "2020", atributos: {} },
		);
	if (sorte < 0.9)
		return sessao.envolver(
			faixa,
			s.proximo() < 0.25
				? {
						tipo: s.um(["prefacio", "dedicatoria"]),
						id: s.um(["prefacio", "dedicatoria"]),
						atributos: {},
						declarada: "no_modelo",
					}
				: {
						tipo: "capitulo",
						id: `c${passo}`,
						atributos: {},
						declarada: "no_texto",
						parte: {
							motivacao: s.um(["A história anda.", ""]),
							intencao:
								s.proximo() < 0.5
									? {
											natureza: "persuasiva",
											sentimento: "Calma.",
											acao: "Ler.",
										}
									: {
											natureza: "funcional",
											proposito: "Apresentar.",
											acao: "Reconhecer.",
											criterioDeSucesso: "Está marcado.",
										},
							informacao:
								s.proximo() < 0.5 ? [] : [{ alcance: "tipo", tipo: "data" }],
							informacaoVedada: [],
							precondicao: "dispensada",
						},
					},
		);
	if (sorte < 0.95) return sessao.desfazer();
	return sessao.refazer();
}

test("depois de cada operação, a marcação da sessão reabre no mesmo estado (400 sequências sorteadas)", () => {
	const feitas = { escrever: 0, comTag: 0, comParteDentroDeParte: 0 };
	for (let semente = 1; semente <= 400; semente++) {
		const s = sorteador(semente);
		let sessao = criarSessao(modelo);
		for (let passo = 0; passo < 40; passo++) {
			const resultado = operar(s, sessao, passo);
			if (resultado.resultado !== "feito") continue;
			sessao = resultado.sessao;
			const { texto, tags, partes } = sessao.estado;
			const marcado = sessao.marcacao();
			const reaberta = abrirSessao(modelo, marcado);
			const onde = `semente ${semente}, passo ${passo}: ${JSON.stringify(marcado)}`;
			assert.equal(reaberta.resultado, "aberta", onde);
			if (reaberta.resultado !== "aberta") return;
			assert.deepEqual(
				{
					texto: reaberta.sessao.estado.texto,
					tags: reaberta.sessao.estado.tags,
					partes: reaberta.sessao.estado.partes,
				},
				{ texto, tags, partes },
				onde,
			);
			assert.equal(reaberta.sessao.marcacao(), marcado, onde);
			// a conferência e o contexto respondem em qualquer estado
			sessao.conferir();
			sessao.contextoEm(s.inteiro(texto.length + 1));
		}
		feitas.escrever += sessao.estado.texto.length > 0 ? 1 : 0;
		feitas.comTag += sessao.estado.tags.length > 0 ? 1 : 0;
		feitas.comParteDentroDeParte += sessao.estado.partes.some(
			(parte) => parte.partes.length > 0,
		)
			? 1
			: 0;
	}
	assert.ok(feitas.escrever > 300, JSON.stringify(feitas));
	assert.ok(feitas.comTag > 100, JSON.stringify(feitas));
	assert.ok(feitas.comParteDentroDeParte > 100, JSON.stringify(feitas));
});
