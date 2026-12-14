/**
 * A conta das faixas: o que cabe no texto, o que se sobrepõe, o que contém, e
 * para onde vai cada faixa quando o texto muda.
 */
import type { Faixa, ParteNaFaixa } from "./escrita.types.ts";

/** A faixa cabe num texto do tamanho dado. */
export const cabe = (faixa: Faixa, tamanho: number): boolean =>
	Number.isInteger(faixa.inicio) &&
	Number.isInteger(faixa.fim) &&
	0 <= faixa.inicio &&
	faixa.inicio <= faixa.fim &&
	faixa.fim <= tamanho;

export const vazia = (faixa: Faixa): boolean => faixa.inicio === faixa.fim;

export const iguais = (a: Faixa, b: Faixa): boolean =>
	a.inicio === b.inicio && a.fim === b.fim;

/** As duas têm texto em comum. */
export const sobrepoe = (a: Faixa, b: Faixa): boolean =>
	a.inicio < b.fim && b.inicio < a.fim;

/** `dentro` está toda em `fora`, as pontas incluídas. */
export const contem = (fora: Faixa, dentro: Faixa): boolean =>
	fora.inicio <= dentro.inicio && dentro.fim <= fora.fim;

/** Uma está antes ou depois da outra, podendo encostar. */
export const separadas = (a: Faixa, b: Faixa): boolean =>
	a.fim <= b.inicio || b.fim <= a.inicio;

/**
 * As partes abertas num ponto do texto, da mais ampla à mais interna. A parte
 * envolve as duas pontas dela; entre duas que se encostam, vale a primeira.
 */
export function pilhaEm(
	partes: readonly ParteNaFaixa[],
	posicao: number,
): ParteNaFaixa[] {
	const aberta = partes.find(
		({ faixa }) => faixa.inicio <= posicao && posicao <= faixa.fim,
	);
	return aberta === undefined
		? []
		: [aberta, ...pilhaEm(aberta.partes, posicao)];
}

/** Todas as partes, as de dentro depois da que as envolve, na ordem do texto. */
export function todasAsPartes(partes: readonly ParteNaFaixa[]): ParteNaFaixa[] {
	return partes.flatMap((parte) => [parte, ...todasAsPartes(parte.partes)]);
}

/** A troca do texto de `faixa` por um texto que muda o tamanho em `diferenca`. */
export interface Troca {
	faixa: Faixa;
	diferenca: number;
}

/**
 * Para onde vai um trecho marcado (tag, sugestão, recusa, dúvida) depois da
 * troca. O que vem antes desloca o trecho; o que vem depois não o toca; o que
 * acontece todo dentro dele muda o tamanho dele; o resto o desfaz, como desfaz
 * o trecho que ficaria vazio.
 */
export function trechoDepoisDaTroca(
	trecho: Faixa,
	{ faixa, diferenca }: Troca,
): Faixa | "desfeito" {
	if (faixa.fim <= trecho.inicio)
		return {
			inicio: trecho.inicio + diferenca,
			fim: trecho.fim + diferenca,
		};
	if (faixa.inicio >= trecho.fim) return trecho;
	if (!contem(trecho, faixa)) return "desfeito";
	const fim = trecho.fim + diferenca;
	return fim > trecho.inicio ? { inicio: trecho.inicio, fim } : "desfeito";
}

/**
 * As partes depois da troca, ou a parte que a troca pegaria pela metade.
 *
 * A inserção num ponto alonga as partes abertas ali (`pilhaEm`) e desloca as
 * que começam dali em diante. A troca de um pedaço precisa estar toda dentro,
 * toda antes ou toda depois de cada parte.
 */
export function partesDepoisDaTroca(
	partes: readonly ParteNaFaixa[],
	troca: Troca,
): ParteNaFaixa[] | { cruza: ParteNaFaixa } {
	const { faixa, diferenca } = troca;
	const abertas = vazia(faixa) ? pilhaEm(partes, faixa.inicio) : undefined;
	const mover = (
		lista: readonly ParteNaFaixa[],
	): ParteNaFaixa[] | { cruza: ParteNaFaixa } => {
		const movidas: ParteNaFaixa[] = [];
		for (const parte of lista) {
			const { inicio, fim } = parte.faixa;
			let nova: Faixa;
			if (abertas !== undefined) {
				if (abertas.includes(parte)) nova = { inicio, fim: fim + diferenca };
				else if (inicio >= faixa.inicio)
					nova = { inicio: inicio + diferenca, fim: fim + diferenca };
				else nova = parte.faixa;
			} else if (faixa.fim <= inicio)
				nova = { inicio: inicio + diferenca, fim: fim + diferenca };
			else if (faixa.inicio >= fim) nova = parte.faixa;
			else if (contem(parte.faixa, faixa))
				nova = { inicio, fim: fim + diferenca };
			else return { cruza: parte };
			const dentro = mover(parte.partes);
			if (!Array.isArray(dentro)) return dentro;
			movidas.push({ ...parte, faixa: nova, partes: dentro });
		}
		return movidas;
	};
	return mover(partes);
}
