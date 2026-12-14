/**
 * As portas entram como parâmetro: o reconhecedor acha dados, o avaliador dá o
 * parecer e o gerador propõe texto. Aqui são funções de teste; o pacote não
 * traz nenhuma.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
	abrirSessao,
	avaliarCom,
	type ContextoNoCursor,
	criarSessao,
	gerarCom,
	type PedidoDeParecer,
	type SessaoDeEscrita,
	sugerirCom,
} from "../src/index.ts";
import { LIVRO, modelo } from "./livro.ts";

function aberta(marcado: string): SessaoDeEscrita {
	const resultado = abrirSessao(modelo, marcado);
	assert.equal(resultado.resultado, "aberta", JSON.stringify(resultado));
	if (resultado.resultado !== "aberta") throw new Error("inalcançável");
	return resultado.sessao;
}

/** Reconhecedor de teste: todo número de quatro dígitos é uma data. */
const reconhecerAnos = (texto: string) =>
	[...texto.matchAll(/\b\d{4}\b/g)].map((achado) => ({
		faixa: { inicio: achado.index, fim: achado.index + achado[0].length },
		tag: { tipo: "data", id: achado[0], atributos: {} },
	}));

test("sugerirCom sugere o que o reconhecedor acha e devolve o que a sessão recusa", async () => {
	const escrito = criarSessao(modelo).escrever(
		{ inicio: 0, fim: 0 },
		"De 1999 a 2020, e de novo em 2021.",
	);
	assert.equal(escrito.resultado, "feito");
	if (escrito.resultado !== "feito") return;
	const marcado = escrito.sessao.marcar(
		{ inicio: 3, fim: 7 },
		{ tipo: "data", id: "1999", atributos: {} },
	);
	assert.equal(marcado.resultado, "feito");
	if (marcado.resultado !== "feito") return;

	const { sessao, recusados } = await sugerirCom(
		marcado.sessao,
		reconhecerAnos,
	);
	assert.deepEqual(
		sessao.estado.sugestoes.map(({ id, tag }) => [id, tag.id]),
		[
			["s1", "2020"],
			["s2", "2021"],
		],
	);
	assert.deepEqual(
		recusados.map(({ achado, falha }) => [achado.tag.id, falha.falha]),
		[["1999", "tag_sobreposta"]],
	);

	// a sugestão recusada não volta quando o reconhecedor roda de novo
	const recusada = sessao.recusar("s1");
	assert.equal(recusada.resultado, "feito");
	if (recusada.resultado !== "feito") return;
	const aceita = recusada.sessao.aceitar("s2");
	assert.equal(aceita.resultado, "feito");
	if (aceita.resultado !== "feito") return;
	const deNovo = await sugerirCom(aceita.sessao, async (texto) =>
		reconhecerAnos(texto),
	);
	assert.deepEqual(deNovo.sessao.estado.sugestoes, []);
	assert.deepEqual(
		deNovo.recusados.map(({ achado, falha }) => [achado.tag.id, falha.falha]),
		[
			["1999", "tag_sobreposta"],
			["2020", "sugestao_ja_recusada"],
			["2021", "tag_sobreposta"],
		],
	);
});

test("avaliarCom pede o parecer só das partes a confirmar e o guarda com a procedência", async () => {
	const sessao = aberta(LIVRO);
	assert.equal(sessao.prontidao().prontidao, "pendente");
	const pedidos: PedidoDeParecer[] = [];
	const avaliado = await avaliarCom(sessao, (pedido) => {
		pedidos.push(pedido);
		return {
			parecer: "cumpre",
			justificativa: "A frase acolhe quem chega.",
			procedencia: {
				arquivo: "pareceres/dedicatoria.md",
				trecho: "A frase acolhe quem chega.",
			},
		};
	});
	assert.deepEqual(
		pedidos.map(({ parte, intencao, texto }) => [
			parte.id,
			intencao.intencao.natureza,
			texto,
		]),
		[["dedicatoria", "persuasiva", "Para quem lê devagar."]],
	);
	assert.deepEqual(avaliado.avaliadas, [
		{ tipo: "dedicatoria", id: "dedicatoria" },
	]);
	assert.deepEqual(avaliado.sessao.estado.pareceres, [
		{
			parte: { tipo: "dedicatoria", id: "dedicatoria" },
			parecer: "cumpre",
			justificativa: "A frase acolhe quem chega.",
			procedencia: {
				arquivo: "pareceres/dedicatoria.md",
				trecho: "A frase acolhe quem chega.",
			},
			texto: "Para quem lê devagar.",
		},
	]);
	assert.deepEqual(avaliado.sessao.prontidao(), { prontidao: "pronto" });
	// com tudo conferido, o avaliador não é chamado de novo
	await avaliarCom(avaliado.sessao, () => {
		throw new Error("não era para pedir parecer");
	});
});

test("gerarCom entrega o contexto no cursor ao gerador e devolve a proposta, sem escrever", async () => {
	const sessao = aberta(
		':::prefacio{#prefacio}\nEscrito por :pessoa[Ana Lima]{#ana_lima papel="autora"}.\n:::',
	);
	const recebidos: ContextoNoCursor[] = [];
	const { contexto, proposta } = await gerarCom(sessao, 5, (dado) => {
		recebidos.push(dado);
		return `Falta dizer: ${dado.falta.map((item) => item.tipo).join(", ")}.`;
	});
	assert.equal(proposta, "Falta dizer: data.");
	assert.deepEqual(recebidos, [contexto]);
	assert.deepEqual(
		contexto.pilha.map(({ id, parte }) => [id, parte.intencao.natureza]),
		[["prefacio", "funcional"]],
	);
	assert.equal(sessao.estado.texto, "Escrito por Ana Lima.");
});
