/**
 * # PRISMA Intent Use Cases
 *
 * Especialização do PRISMA Intent para a especificação de um sistema por
 * casos de uso: a definição única dos termos com que se escreve, se acompanha
 * e se altera essa especificação.
 *
 * Depende de `@prisma-intent/core` e nunca o contrário. Nenhum ator, história
 * ou sistema concreto vive neste pacote: a instância fica com quem a usa.
 */
export {
	type Idioma,
	idiomas,
	type RotulosDosTermos,
	rotulos,
} from "./rotulos.ts";
export {
	cicloDeAlteracao,
	type Distincao,
	decisoes,
	estacoes,
	etapasDaSuperficie,
	type IdDaDecisao,
	type IdDaEstacao,
	type IdDaEtapa,
	type IdDaPeca,
	type IdDoCicloDeAlteracao,
	type IdDoTermo,
	naoConfundirCom,
	ordemDasEstacoes,
	ordemDasEtapas,
	pecasDaEspecificacao,
	termos,
} from "./vocabulario.ts";
