/**
 * O que a leitura devolve: os trechos, cada um com o lugar de onde veio, ou as
 * falhas que a impediram.
 */
import type { PeloMenosUm, Tag, Trecho } from "@prisma-intent/core";

/** Um ponto do texto lido. */
export interface PontoNoTexto {
	/** A partir de 1. */
	linha: number;
	/** A partir de 1, em unidades de `string` do JavaScript. */
	coluna: number;
	/** A partir de 0: `texto.slice(inicio.deslocamento, fim.deslocamento)`. */
	deslocamento: number;
}

/** Onde, no texto lido, algo começa e termina (o fim fica de fora). */
export interface Intervalo {
	inicio: PontoNoTexto;
	fim: PontoNoTexto;
}

/** Um trecho e o intervalo do texto de onde ele veio. */
export interface Pedaco<TTag extends Tag = Tag> {
	trecho: Trecho<TTag>;
	intervalo: Intervalo;
}

/**
 * O que há num texto com partes: um trecho, ou uma parte com o que ela
 * envolve. Sem partes, é uma lista de trechos.
 */
export type Conteudo<TTag extends Tag = Tag, TParte extends Tag = Tag> =
	| Trecho<TTag>
	| ParteNoTexto<TParte, TTag>;

/**
 * A parte dentro de um texto: o tipo, o id e os atributos dela, e o conteúdo
 * que ela envolve, que aceita outras partes. É para a parte o que `TagNoTexto`
 * é para a tag: a tag leva o rótulo, a parte leva o conteúdo.
 */
export type ParteNoTexto<
	TParte extends Tag = Tag,
	TTag extends Tag = Tag,
> = TParte & { conteudo: readonly Conteudo<TTag, TParte>[] };

/** Uma parte lida: onde está no texto e o que envolve. */
export interface ParteLida<TParte extends Tag = Tag> {
	/** O tipo, o id e os atributos, conferidos contra o registro de partes. */
	parte: TParte;
	/** Do começo da cerca que abre ao fim da cerca que fecha. */
	intervalo: Intervalo;
	/** O que ela envolve: as linhas entre a cerca que abre e a que fecha. */
	interior: Intervalo;
	/**
	 * Os pedaços que ela envolve, os das partes de dentro incluídos: de `inicio`
	 * até antes de `fim`, em `pedacos` e em `trechos`.
	 */
	pedacos: { inicio: number; fim: number };
	/** As partes diretamente dentro dela, na ordem do texto. */
	partes: readonly ParteLida<TParte>[];
}

/** O que a leitura recusa. Cada falha diz onde está. */
export type FalhaDeMarcacao =
	/** O catálogo não tem o tipo. Inclui `palavra:palavra` sem espaço, que é tag: escreva `\:`. */
	| { falha: "tipo_nao_registrado"; tipo: string; intervalo: Intervalo }
	/** A tag não tem `#id` (ou `id=`), ou ele é vazio. */
	| { falha: "id_ausente"; tipo: string; intervalo: Intervalo }
	/** O tipo não declara o atributo. */
	| {
			falha: "atributo_nao_declarado";
			tipo: string;
			atributo: string;
			intervalo: Intervalo;
	  }
	/** O atributo só aceita os valores da lista, e o valor não está nela. */
	| {
			falha: "valor_fora_dos_aceitos";
			tipo: string;
			atributo: string;
			valor: string;
			aceitos: PeloMenosUm<string>;
			intervalo: Intervalo;
	  }
	/** Falta um atributo obrigatório. */
	| {
			falha: "atributo_obrigatorio_ausente";
			tipo: string;
			atributo: string;
			/** `sempre`, ou os atributos presentes que o tornaram obrigatório. */
			exigido:
				| { por: "sempre" }
				| { por: "atributos_presentes"; presentes: PeloMenosUm<string> };
			intervalo: Intervalo;
	  }
	/** O rótulo (`[`) ou os atributos (`{`) da tag abriram e não fecharam. */
	| {
			falha: "tag_sem_fechamento";
			tipo: string;
			aberto: "rotulo" | "atributos";
			intervalo: Intervalo;
	  }
	/** Há uma tag dentro do rótulo de outra; o rótulo é texto. */
	| { falha: "tag_no_rotulo"; tipo: string; intervalo: Intervalo }
	/** A parte abriu (`:::tipo`) e o texto acabou, ou a parte de fora fechou, sem a cerca dela. */
	| { falha: "parte_sem_fechamento"; tipo: string; intervalo: Intervalo }
	/** A parte tem rótulo (`:::tipo[rótulo]`); o que ela envolve vai entre as cercas. */
	| { falha: "rotulo_na_parte"; tipo: string; intervalo: Intervalo }
	/**
	 * A linha começa como abertura de parte (`:::` e um nome) e não é uma: os
	 * atributos não fecharam, ou há texto depois deles.
	 */
	| { falha: "abertura_malformada"; intervalo: Intervalo };

/**
 * Resultado da leitura: os trechos, os pedaços, o conteúdo e as partes, ou as
 * falhas.
 */
export type ResultadoDaLeitura<
	TTag extends Tag = Tag,
	TParte extends Tag = Tag,
> =
	| {
			resultado: "lido";
			/** O texto e as tags, na ordem, sem as partes que os envolvem. */
			trechos: readonly Trecho<TTag>[];
			/** Os mesmos trechos, na mesma ordem, com o intervalo de cada um. */
			pedacos: readonly Pedaco<TTag>[];
			/**
			 * Os trechos e as partes, cada parte com o que envolve: o que
			 * `escreverMarcacao` recebe. Sem partes, é igual a `trechos`.
			 */
			conteudo: readonly Conteudo<TTag, TParte>[];
			/** As partes de fora, na ordem do texto, cada uma com as de dentro. */
			partes: readonly ParteLida<TParte>[];
	  }
	| { resultado: "recusado"; falhas: PeloMenosUm<FalhaDeMarcacao> };
