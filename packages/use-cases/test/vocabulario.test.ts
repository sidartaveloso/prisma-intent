import assert from "node:assert/strict";
import { test } from "node:test";
import type { Vocabulario } from "@prisma-intent/core";
import {
	cicloDeAlteracao,
	decisoes,
	estacoes,
	etapasDaSuperficie,
	idiomas,
	naoConfundirCom,
	ordemDasEstacoes,
	ordemDasEtapas,
	pecasDaEspecificacao,
	rotulos,
	termos,
} from "../src/index.ts";
import { historias } from "./exemplo.ts";

const vocabularios: Record<string, Vocabulario<string>> = {
	pecasDaEspecificacao,
	estacoes,
	etapasDaSuperficie,
	cicloDeAlteracao,
	decisoes,
};

for (const [nome, vocabulario] of Object.entries(vocabularios)) {
	test(`${nome}: todo termo tem id, nome e definição`, () => {
		const entradas = Object.entries(vocabulario);
		assert.ok(entradas.length > 0, `${nome} está vazio`);
		for (const [chave, termo] of entradas) {
			assert.equal(termo.id, chave);
			assert.ok(termo.nome.trim().length > 0, `${nome}.${chave}: sem nome`);
			assert.ok(
				termo.descricao.trim().length > 0,
				`${nome}.${chave}: sem definição`,
			);
		}
	});
}

test("um id pertence a um grupo só, e `termos` reúne todos", () => {
	const vistos = new Map<string, string>();
	for (const [grupo, vocabulario] of Object.entries(vocabularios)) {
		for (const id of Object.keys(vocabulario)) {
			assert.ok(
				!vistos.has(id),
				`${id} está em ${vistos.get(id)} e em ${grupo}`,
			);
			vistos.set(id, grupo);
		}
	}
	assert.deepEqual(Object.keys(termos).sort(), [...vistos.keys()].sort());
});

test("as estações estão na ordem da linha, todas e sem repetição", () => {
	assert.deepEqual(ordemDasEstacoes, [
		"especificado",
		"contrato",
		"memoria",
		"backend",
		"uso",
		"manual",
		"anunciado",
	]);
	assert.equal(new Set(ordemDasEstacoes).size, ordemDasEstacoes.length);
	assert.deepEqual([...ordemDasEstacoes].sort(), Object.keys(estacoes).sort());
});

test("as etapas estão na ordem do ramo, todas e sem repetição", () => {
	assert.deepEqual(ordemDasEtapas, ["existe", "provada", "ponta-a-ponta"]);
	assert.equal(new Set(ordemDasEtapas).size, ordemDasEtapas.length);
	assert.deepEqual(
		[...ordemDasEtapas].sort(),
		Object.keys(etapasDaSuperficie).sort(),
	);
});

test("o que não confundir cita termo que existe, outro que não ele mesmo, e diz a diferença", () => {
	const distincoes = Object.entries(naoConfundirCom);
	assert.ok(distincoes.length > 0);
	for (const [id, lista] of distincoes) {
		assert.ok(id in termos, `${id} não é termo`);
		assert.ok(lista.length > 0, `${id}: lista vazia`);
		for (const { termo, diferenca } of lista) {
			assert.ok(termo in termos, `${id} cita ${termo}, que não existe`);
			assert.notEqual(termo, id, `${id} cita a si mesmo`);
			assert.ok(diferenca.trim().length > 0, `${id} × ${termo}: sem diferença`);
		}
		assert.equal(
			new Set(lista.map(({ termo }) => termo)).size,
			lista.length,
			`${id}: termo repetido`,
		);
	}
});

test("as distinções que mais se confundem estão registradas", () => {
	const citados = (id: keyof typeof naoConfundirCom) =>
		(naoConfundirCom[id] ?? []).map(({ termo }) => termo);
	assert.deepEqual(citados("ator"), ["agente", "personagem"]);
	assert.deepEqual(citados("historia"), ["caso_de_uso"]);
	assert.deepEqual(citados("caso_de_uso"), ["historia"]);
	assert.ok(citados("cenario").includes("fluxo"));
});

test("cada idioma tem rótulo para todo termo, e só para eles", () => {
	assert.deepEqual(Object.keys(rotulos).sort(), [...idiomas].sort());
	for (const idioma of idiomas) {
		assert.deepEqual(
			Object.keys(rotulos[idioma]).sort(),
			Object.keys(termos).sort(),
			idioma,
		);
		for (const [id, rotulo] of Object.entries(rotulos[idioma])) {
			assert.ok(rotulo.trim().length > 0, `${idioma}.${id}: rótulo vazio`);
		}
	}
});

test("o rótulo em português é o nome do termo", () => {
	for (const termo of Object.values(termos)) {
		assert.equal(rotulos["pt-BR"][termo.id], termo.nome);
	}
});

test("a decisão cita as decisões possíveis", () => {
	for (const { nome } of Object.values(decisoes)) {
		assert.ok(
			cicloDeAlteracao.decisao.descricao.includes(nome.toLowerCase()),
			nome,
		);
	}
});

test("uma história de exemplo se localiza pelas ordens", () => {
	const jaNoContrato = historias
		.filter(
			({ estacao }) =>
				ordemDasEstacoes.indexOf(estacao) >=
				ordemDasEstacoes.indexOf("contrato"),
		)
		.map(({ id }) => id);
	assert.deepEqual(jaNoContrato, ["emprestar_livro", "devolver_livro"]);

	const [emprestar] = historias;
	assert.ok(emprestar);
	const maisAdiantada = Object.entries(emprestar.superficies).sort(
		([, a], [, b]) => ordemDasEtapas.indexOf(b) - ordemDasEtapas.indexOf(a),
	)[0];
	assert.deepEqual(maisAdiantada, ["balcao", "provada"]);
	assert.equal(rotulos["en-US"][emprestar.estacao], "Backend");
});
