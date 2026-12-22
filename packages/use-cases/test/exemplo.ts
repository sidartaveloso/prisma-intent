/**
 * Mundo fictício dos testes: o empréstimo de livros de uma biblioteca de
 * bairro.
 */
import type { IdDaEstacao, IdDaEtapa } from "../src/index.ts";

export interface HistoriaDeExemplo {
	id: string;
	ator: string;
	titulo: string;
	estacao: IdDaEstacao;
	superficies: Readonly<Record<string, IdDaEtapa>>;
}

export const historias: readonly HistoriaDeExemplo[] = [
	{
		id: "emprestar_livro",
		ator: "leitor",
		titulo: "O leitor leva um livro emprestado",
		estacao: "backend",
		superficies: { balcao: "provada", aplicativo: "existe" },
	},
	{
		id: "devolver_livro",
		ator: "leitor",
		titulo: "O leitor devolve o livro",
		estacao: "uso",
		superficies: { balcao: "ponta-a-ponta" },
	},
	{
		id: "cadastrar_exemplar",
		ator: "bibliotecario",
		titulo: "O bibliotecário cadastra um exemplar",
		estacao: "especificado",
		superficies: {},
	},
];
