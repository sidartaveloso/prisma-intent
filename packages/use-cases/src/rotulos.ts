/**
 * Rótulos dos termos por idioma, para as páginas que os mostram.
 */
import { type IdDoTermo, termos } from "./vocabulario.ts";

export const idiomas = ["pt-BR", "en-US"] as const;

export type Idioma = (typeof idiomas)[number];

export type RotulosDosTermos = { readonly [K in IdDoTermo]: string };

const emPortugues = Object.fromEntries(
	Object.values(termos).map((termo) => [termo.id, termo.nome]),
) as RotulosDosTermos;

const emIngles: RotulosDosTermos = {
	sistema: "System",
	ator: "Actor",
	historia: "Story",
	caso_de_uso: "Use case",
	cenario: "Scenario",
	agente: "Agent",
	fluxo: "Flow",
	personagem: "Character",
	elenco: "Cast",
	superficie: "Surface",
	estacao: "Station",
	etapa: "Stage",
	especificado: "Specified",
	contrato: "Contract",
	memoria: "Memory",
	backend: "Backend",
	uso: "In use",
	manual: "Manual",
	anunciado: "Announced",
	existe: "Exists",
	provada: "Proven",
	"ponta-a-ponta": "End to end",
	versao: "Version",
	proposta_de_alteracao: "Change proposal",
	parte: "Party",
	responsavel: "Decision owner",
	decisao: "Decision",
	de_acordo: "Agree",
	rejeitar: "Reject",
	ajustar: "Adjust",
};

export const rotulos: { readonly [I in Idioma]: RotulosDosTermos } = {
	"pt-BR": emPortugues,
	"en-US": emIngles,
};
