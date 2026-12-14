/**
 * O modelo do documento, declarado por quem constrói a escrita.
 */
import type { RegistroDeTipos } from "@prisma-intent/core";
import type { ModeloDoDocumento } from "./escrita.types.ts";

/**
 * Declara o modelo do documento preservando os literais dos registros: a
 * parte que promete ou veda um tipo que o registro não tem, ou que é de um
 * tipo de parte não registrado, não compila.
 *
 * @example
 * const modelo = definirModelo({
 *   tipos,
 *   tiposDeParte,
 *   partes: [{
 *     tipo: "prefacio",
 *     id: "prefacio",
 *     parte: {
 *       motivacao: "Quem abre o livro decide aqui se segue lendo.",
 *       intencao: { natureza: "funcional", proposito: "Dizer quem escreveu.",
 *         acao: "Localizar a autora.", criterioDeSucesso: "A autora está marcada." },
 *       informacao: [{ alcance: "atributo", tipo: "pessoa", atributo: "papel" }],
 *       informacaoVedada: [],
 *       precondicao: "dispensada",
 *     },
 *   }],
 *   parecer: "aconselha",
 * });
 */
export function definirModelo<
	const TTipos extends RegistroDeTipos,
	const TTiposDeParte extends RegistroDeTipos,
>(modelo: ModeloDoDocumento<TTipos, TTiposDeParte>): ModeloDoDocumento {
	// Os literais conferem a declaração; a sessão lê o modelo pelos registros.
	return modelo as unknown as ModeloDoDocumento;
}
