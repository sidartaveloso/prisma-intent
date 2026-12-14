/**
 * O modelo fictício dos testes: um livro com prefácio e dedicatória declarados
 * no modelo, e capítulos que declaram a intenção no texto.
 */
import { registrarTipos } from "@prisma-intent/core";
import { ATRIBUTOS_DA_INTENCAO, definirModelo } from "../src/index.ts";

export const tipos = registrarTipos({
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
		},
	},
	data: {
		nome: "Data",
		descricao: "Um dia, um mês ou um ano.",
		formaDoId: "^[0-9-]+$",
		declaracao: "dispensada",
		atributos: {},
	},
});

export const tiposDeParte = registrarTipos({
	prefacio: {
		nome: "Prefácio",
		descricao: "Quem escreveu e quando.",
		formaDoId: "^[a-z0-9_]+$",
		declaracao: "exigida",
		atributos: {},
	},
	dedicatoria: {
		nome: "Dedicatória",
		descricao: "A quem o livro se dá.",
		formaDoId: "^[a-z0-9_]+$",
		declaracao: "exigida",
		atributos: {},
	},
	capitulo: {
		nome: "Capítulo",
		descricao: "Uma divisão do livro, com a intenção declarada no texto.",
		formaDoId: "^[a-z0-9_]+$",
		declaracao: "dispensada",
		atributos: ATRIBUTOS_DA_INTENCAO,
	},
});

export const modelo = definirModelo({
	tipos,
	tiposDeParte,
	partes: [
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
				informacaoVedada: [],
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
	],
	parecer: "impede",
});

export const LIVRO = `:::prefacio{#prefacio}
Escrito por :pessoa[Ana Lima]{#ana_lima papel="autora"} em :data[2020]{#2020}.
:::

:::dedicatoria{#dedicatoria}
Para quem lê devagar.
:::`;
