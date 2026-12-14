/**
 * A parte de um documento e a intenção dela (pacote 2026-000004).
 *
 * A tag diz o que um trecho é. A parte diz para que um pedaço do documento
 * existe e como se sabe que cumpriu: a motivação, a intenção, a informação que
 * ela promete carregar e o fato sem o qual não pode existir. A conferência
 * devolve, parte por parte, se a intenção foi cumprida, não foi ou está por
 * confirmar.
 *
 * Aqui fica só a forma. Declarar as partes de um documento, somar a intenção
 * da parte interna à da externa e conferir contra as tags do texto moram fora
 * do core.
 */
import type { RegistroDeTipos } from "./tag.ts";
import type { PeloMenosUm, Redacao } from "./utilitarios.ts";

/** A parte existe para provocar algo em quem lê. Não tem critério de sucesso. */
export type IntencaoPersuasiva = {
	natureza: "persuasiva";
	/** O que quem lê deve sentir. */
	sentimento: Redacao;
	/** O que se espera que quem lê faça. */
	acao: Redacao;
};

/** A parte existe para que quem lê consiga algo, e diz como se sabe que conseguiu. */
export type IntencaoFuncional = {
	natureza: "funcional";
	/** Para que a parte serve a quem lê. */
	proposito: Redacao;
	/** O que quem lê faz com a parte. */
	acao: Redacao;
	/** O que se observa quando a parte cumpriu o propósito. */
	criterioDeSucesso: Redacao;
};

/**
 * Para que a parte existe.
 *
 * A natureza separa as duas porque se conferem de formas diferentes: a
 * funcional tem um critério observável, a persuasiva depende de um parecer.
 * Não há parte sem natureza, nem persuasiva com critério de sucesso, nem
 * funcional sem ele.
 */
export type IntencaoDaParte = IntencaoPersuasiva | IntencaoFuncional;

/**
 * Um dado que a parte promete carregar: um tipo do registro, ou um atributo
 * que esse tipo declara.
 *
 * Os literais do registro são preservados: apontar para tipo ou atributo que o
 * registro não tem não compila.
 *
 * @example
 * type Prometida = InformacaoPrometida<typeof tipos>;
 * const autor: Prometida = { alcance: "tipo", tipo: "pessoa" };
 * const papel: Prometida = { alcance: "atributo", tipo: "pessoa", atributo: "papel" };
 */
export type InformacaoPrometida<
	TTipos extends RegistroDeTipos = RegistroDeTipos,
> = {
	[K in keyof TTipos & string]:
		| {
				/** Basta o texto da parte ter uma tag do tipo. */
				alcance: "tipo";
				tipo: K;
		  }
		| {
				/** A tag do tipo precisa trazer o atributo. */
				alcance: "atributo";
				tipo: K;
				atributo: keyof TTipos[K]["atributos"] & string;
		  };
}[keyof TTipos & string];

/** O fato externo sem o qual a parte não pode existir. */
export type PrecondicaoDaParte =
	| { precondicao: "dispensada" }
	| {
			precondicao: "exigida";
			/** O que precisa ser verdade fora do documento. */
			fatoExterno: Redacao;
	  };

/**
 * A parte de um documento: por que existe, para que existe, o que promete
 * carregar e do que depende.
 *
 * @example
 * const prefacio: ParteDeDocumento<typeof tipos> = {
 *   motivacao: "Quem abre o livro decide aqui se segue lendo.",
 *   intencao: {
 *     natureza: "funcional",
 *     proposito: "Dizer quem escreveu e quando.",
 *     acao: "Localizar o autor e a data.",
 *     criterioDeSucesso: "O autor e a data estão marcados no texto.",
 *   },
 *   informacao: [
 *     { alcance: "tipo", tipo: "data" },
 *     { alcance: "atributo", tipo: "pessoa", atributo: "papel" },
 *   ],
 *   precondicao: "dispensada",
 * };
 */
export type ParteDeDocumento<TTipos extends RegistroDeTipos = RegistroDeTipos> =
	{
		/** Por que a parte existe no documento. */
		motivacao: Redacao;
		intencao: IntencaoDaParte;
		/** O que a parte promete carregar. Sem promessa de dado, a lista é vazia. */
		informacao: readonly InformacaoPrometida<TTipos>[];
	} & PrecondicaoDaParte;

/**
 * O que a conferência diz da intenção de uma parte.
 *
 * `a_confirmar` é um valor, como em `Certeza`: a conferência que ainda não
 * sabe diz que não sabe, e por quê, em vez de escolher um dos outros dois.
 *
 * `TFalta` é o que pode faltar. O padrão é a informação prometida; quem
 * confere outra coisa fornece o próprio tipo.
 */
export type ResultadoDaConferencia<TFalta = InformacaoPrometida> =
	| { estado: "cumprida" }
	| {
			estado: "nao_cumprida";
			/** O que a parte prometeu e não está no texto. */
			falta: PeloMenosUm<TFalta>;
	  }
	| {
			estado: "a_confirmar";
			/** Por que ainda não se sabe. */
			porque: Redacao;
	  };
