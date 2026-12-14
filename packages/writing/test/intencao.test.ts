/**
 * A intenção declarada no texto: os atributos da parte e a parte do core que
 * eles formam, ida e volta; e o modelo, que não compila quando aponta para o
 * que os registros não têm.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import type { ParteDeDocumento } from "@prisma-intent/core";
import {
	atributosDaParte,
	definirModelo,
	parteDosAtributos,
} from "../src/index.ts";
import { tipos, tiposDeParte } from "./livro.ts";

const funcional: ParteDeDocumento = {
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
	informacaoVedada: [{ alcance: "tipo", tipo: "pessoa" }],
	precondicao: "exigida",
	fatoExterno: "O livro tem mais de um capítulo.",
};

const persuasiva: ParteDeDocumento = {
	motivacao: "",
	intencao: { natureza: "persuasiva", sentimento: "Calma.", acao: "" },
	informacao: [],
	informacaoVedada: [],
	precondicao: "dispensada",
};

test("atributosDaParte escreve a intenção nos atributos da parte", () => {
	assert.deepEqual(atributosDaParte(funcional), {
		natureza: "funcional",
		motivacao: "A história precisa andar.",
		acao: "Reconhecer as pessoas.",
		proposito: "Apresentar quem aparece.",
		criterio: "Cada pessoa está marcada.",
		promete: "pessoa.papel data",
		veda: "pessoa",
		precondicao: "O livro tem mais de um capítulo.",
	});
	assert.deepEqual(atributosDaParte(persuasiva), {
		natureza: "persuasiva",
		motivacao: "",
		acao: "",
		sentimento: "Calma.",
	});
});

test("parteDosAtributos é a inversa, e devolve à parte os outros atributos", () => {
	for (const parte of [funcional, persuasiva])
		assert.deepEqual(
			parteDosAtributos({ ...atributosDaParte(parte), numero: "1" }, tipos),
			{ intencao: "declarada", parte, outros: { numero: "1" } },
		);
});

test("sem atributo da intenção, a parte não a declara no texto", () => {
	assert.deepEqual(parteDosAtributos({ numero: "1" }, tipos), {
		intencao: "ausente",
		outros: { numero: "1" },
	});
});

test("a natureza decide o que falta e o que não cabe", () => {
	assert.deepEqual(
		parteDosAtributos(
			{ natureza: "funcional", motivacao: "m", acao: "a", sentimento: "s" },
			tipos,
		),
		{
			intencao: "recusada",
			falhas: [
				{ falha: "atributo_ausente", atributo: "proposito" },
				{ falha: "atributo_ausente", atributo: "criterio" },
				{ falha: "atributo_sem_cabimento", atributo: "sentimento" },
			],
		},
	);
	assert.deepEqual(
		parteDosAtributos(
			{ natureza: "persuasiva", sentimento: "s", proposito: "p" },
			tipos,
		),
		{
			intencao: "recusada",
			falhas: [
				{ falha: "atributo_ausente", atributo: "motivacao" },
				{ falha: "atributo_ausente", atributo: "acao" },
				{ falha: "atributo_sem_cabimento", atributo: "proposito" },
			],
		},
	);
	// sem a natureza, nada se monta
	assert.deepEqual(
		parteDosAtributos({ motivacao: "m" }, tipos).intencao,
		"recusada",
	);
});

test("promete e veda apontam para o registro de tipos", () => {
	assert.deepEqual(
		parteDosAtributos(
			{
				...atributosDaParte(persuasiva),
				promete: "pessoa.idade  data",
				veda: "anexo constructor",
			},
			tipos,
		),
		{
			intencao: "recusada",
			falhas: [
				{
					falha: "informacao_fora_do_registro",
					atributo: "promete",
					valor: "pessoa.idade",
				},
				{
					falha: "informacao_fora_do_registro",
					atributo: "veda",
					valor: "anexo",
				},
				{
					falha: "informacao_fora_do_registro",
					atributo: "veda",
					valor: "constructor",
				},
			],
		},
	);
});

test("definirModelo: apontar para o que os registros não têm não compila", () => {
	const parte = (informacao: ParteDeDocumento<typeof tipos>["informacao"]) =>
		({ ...persuasiva, informacao }) as ParteDeDocumento<typeof tipos>;
	definirModelo({
		tipos,
		tiposDeParte,
		partes: [
			{
				tipo: "prefacio",
				id: "prefacio",
				parte: parte([
					{ alcance: "tipo", tipo: "data" },
					{ alcance: "atributo", tipo: "pessoa", atributo: "papel" },
				]),
			},
			// @ts-expect-error tipo de parte que o registro de partes não tem
			{ tipo: "epilogo", id: "epilogo", parte: parte([]) },
			{
				tipo: "dedicatoria",
				id: "dedicatoria",
				parte: {
					...persuasiva,
					// @ts-expect-error tipo que o registro de tipos não tem
					informacao: [{ alcance: "tipo", tipo: "anexo" }],
					informacaoVedada: [
						// @ts-expect-error atributo que o tipo não declara
						{ alcance: "atributo", tipo: "pessoa", atributo: "idade" },
					],
				},
			},
		],
		parecer: "aconselha",
	});
});
