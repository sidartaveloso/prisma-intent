/**
 * Registros fictícios de um livro, para os testes das partes: os tipos das
 * tags que o texto cita e, num registro próprio, os tipos das partes que o
 * envolvem. Os atributos da intenção são atributos comuns do registro de
 * partes.
 */
import { registrarTipos } from "@prisma-intent/core";

export const tiposDoLivro = registrarTipos({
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

/** O que a parte declara da intenção dela, no próprio texto. */
const INTENCAO = {
	natureza: {
		descricao: "Se a parte existe para provocar algo ou para servir a algo.",
		valores: "enumerados",
		aceitos: ["persuasiva", "funcional"],
		presenca: "obrigatoria_quando",
		presente: ["sentimento", "acao", "proposito", "criterio"],
	},
	sentimento: {
		descricao: "O que quem lê deve sentir.",
		valores: "livres",
		presenca: "opcional",
	},
	acao: {
		descricao: "O que se espera que quem lê faça.",
		valores: "livres",
		presenca: "obrigatoria_quando",
		presente: ["natureza"],
	},
	proposito: {
		descricao: "Para que a parte serve a quem lê.",
		valores: "livres",
		presenca: "opcional",
	},
	criterio: {
		descricao: "O que se observa quando a parte cumpriu o propósito.",
		valores: "livres",
		presenca: "opcional",
	},
} as const;

const parte = (nome: string, descricao: string) =>
	({
		nome,
		descricao,
		formaDoId: "^[a-z0-9_]+$",
		declaracao: "dispensada",
		atributos: INTENCAO,
	}) as const;

export const partesDoLivro = registrarTipos({
	livro: {
		nome: "Livro",
		descricao: "O livro inteiro.",
		formaDoId: "^[a-z0-9_]+$",
		declaracao: "exigida",
		atributos: {},
	},
	prefacio: parte("Prefácio", "Quem escreveu, quando e por quê."),
	introducao: parte("Introdução", "O que o livro trata e como está dividido."),
	capitulo: parte("Capítulo", "Uma divisão do livro."),
});
