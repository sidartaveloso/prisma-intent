/**
 * Vocabulário da especificação por casos de uso.
 *
 * Os termos valem para qualquer sistema. Quais são os atores e as histórias
 * de um sistema concreto é instância, e fica com quem usa.
 */
import {
	definirVocabulario,
	type Redacao,
	type Vocabulario,
} from "@prisma-intent/core";

/** As peças de que uma especificação é feita. */
export const pecasDaEspecificacao = definirVocabulario({
	sistema: {
		nome: "Sistema",
		descricao:
			"O que está sendo especificado: o conjunto de regras que os atores exercem, por qualquer superfície.",
	},
	ator: {
		nome: "Ator",
		descricao:
			"O papel de quem age no sistema. É o contrato do que esse papel pode fazer, e não uma pessoa.",
	},
	historia: {
		nome: "História",
		descricao:
			"O que um ator faz no sistema: quem age, o que muda e o que fica impossível depois.",
	},
	caso_de_uso: {
		nome: "Caso de uso",
		descricao:
			"O conjunto de histórias de um mesmo assunto ou de uma mesma fase do sistema.",
	},
	cenario: {
		nome: "Cenário",
		descricao:
			"A composição de atores de um modo de operação: quais participam quando o sistema funciona daquele jeito.",
	},
	agente: {
		nome: "Agente",
		descricao:
			"O participante de uma simulação. Tem um ator como contrato, um grau de autonomia e uma fronteira do que conhece.",
	},
	fluxo: {
		nome: "Fluxo",
		descricao:
			"A espinha de estados por onde as histórias levam o sistema. O caminho inválido não a percorre.",
	},
	personagem: {
		nome: "Personagem",
		descricao:
			"A pessoa fictícia que encarna um ator nos exemplos e nas jornadas.",
	},
	elenco: {
		nome: "Elenco",
		descricao:
			"O conjunto de personagens com que a especificação conta os seus exemplos.",
	},
	superficie: {
		nome: "Superfície",
		descricao:
			"Por onde uma pessoa ou uma IA usa o sistema: painel, linha de comando, aplicativo, MCP. Nenhuma superfície carrega regra própria.",
	},
	estacao: {
		nome: "Estação",
		descricao:
			"Cada ponto da linha de produção de uma história, do texto escrito ao anúncio a quem usa.",
	},
	etapa: {
		nome: "Etapa",
		descricao:
			"Cada passo do ramo de uma superfície: o quanto uma história já está naquela superfície.",
	},
});

export type IdDaPeca = keyof typeof pecasDaEspecificacao;

/** As estações da linha de produção de uma história. */
export const estacoes = definirVocabulario({
	especificado: {
		nome: "Especificado",
		descricao: "A história está escrita na especificação.",
	},
	contrato: {
		nome: "Contrato",
		descricao:
			"A história está no contrato do código: nos tipos e nos testes de contrato.",
	},
	memoria: {
		nome: "Memória",
		descricao:
			"A história está provada em memória, contra uma implementação sem infraestrutura.",
	},
	backend: {
		nome: "Backend",
		descricao: "A história está provada contra o backend real.",
	},
	uso: {
		nome: "Uso",
		descricao: "A história está na mão de quem usa, por alguma superfície.",
	},
	manual: {
		nome: "Manual",
		descricao: "A história está no manual de quem usa.",
	},
	anunciado: {
		nome: "Anunciado",
		descricao: "A história foi anunciada a quem usa.",
	},
});

export type IdDaEstacao = keyof typeof estacoes;

export const ordemDasEstacoes = [
	"especificado",
	"contrato",
	"memoria",
	"backend",
	"uso",
	"manual",
	"anunciado",
] as const satisfies readonly IdDaEstacao[];

/** As etapas do ramo de uma superfície. */
export const etapasDaSuperficie = definirVocabulario({
	existe: {
		nome: "Existe",
		descricao: "A superfície consome o contrato e cita a história.",
	},
	provada: {
		nome: "Provada",
		descricao: "Um teste exercita a história naquela superfície, isolada.",
	},
	"ponta-a-ponta": {
		nome: "Ponta a ponta",
		descricao: "Uma jornada passa pela superfície com o sistema inteiro.",
	},
});

export type IdDaEtapa = keyof typeof etapasDaSuperficie;

export const ordemDasEtapas = [
	"existe",
	"provada",
	"ponta-a-ponta",
] as const satisfies readonly IdDaEtapa[];

/** O ciclo de alteração da especificação. */
export const cicloDeAlteracao = definirVocabulario({
	versao: {
		nome: "Versão",
		descricao:
			"A especificação num instante, fechada: o que as partes aceitaram até ali.",
	},
	proposta_de_alteracao: {
		nome: "Proposta de alteração",
		descricao:
			"A mudança que uma parte pede num trecho da especificação, à espera de decisão.",
	},
	parte: {
		nome: "Parte",
		descricao:
			"Cada lado que responde pela especificação: quem pede o sistema e quem o constrói.",
	},
	responsavel: {
		nome: "Responsável",
		descricao: "Quem decide, em cada parte, um tipo de alteração.",
	},
	decisao: {
		nome: "Decisão",
		descricao:
			"A resposta de um responsável a uma proposta de alteração: de acordo, rejeitar ou ajustar.",
	},
});

export type IdDoCicloDeAlteracao = keyof typeof cicloDeAlteracao;

/** As decisões que uma proposta de alteração pode receber. */
export const decisoes = definirVocabulario({
	de_acordo: {
		nome: "De acordo",
		descricao: "O responsável aceita a proposta de alteração como está.",
	},
	rejeitar: {
		nome: "Rejeitar",
		descricao: "O responsável recusa a proposta, e o trecho fica como estava.",
	},
	ajustar: {
		nome: "Ajustar",
		descricao:
			"O responsável devolve a proposta com o que precisa mudar para ser aceita.",
	},
});

export type IdDaDecisao = keyof typeof decisoes;

export type IdDoTermo =
	| IdDaPeca
	| IdDaEstacao
	| IdDaEtapa
	| IdDoCicloDeAlteracao
	| IdDaDecisao;

/** Todos os termos da especialização, num vocabulário só. */
export const termos: Vocabulario<IdDoTermo> = {
	...pecasDaEspecificacao,
	...estacoes,
	...etapasDaSuperficie,
	...cicloDeAlteracao,
	...decisoes,
};

export interface Distincao {
	termo: IdDoTermo;
	diferenca: Redacao;
}

/** O que não confundir com cada termo, e por quê. */
export const naoConfundirCom: {
	readonly [K in IdDoTermo]?: readonly Distincao[];
} = {
	ator: [
		{
			termo: "agente",
			diferenca:
				"O ator é o papel; o agente é quem participa de uma simulação com esse papel por contrato.",
		},
		{
			termo: "personagem",
			diferenca:
				"O ator é o papel; o personagem é a pessoa fictícia que o encarna num exemplo.",
		},
	],
	agente: [
		{
			termo: "ator",
			diferenca:
				"O agente age numa simulação, com autonomia e fronteira de conhecimento; o ator só diz o que o papel pode fazer.",
		},
		{
			termo: "personagem",
			diferenca:
				"O agente age numa simulação; o personagem só ilustra um exemplo ou uma jornada.",
		},
	],
	personagem: [
		{
			termo: "ator",
			diferenca:
				"O personagem tem nome e circunstância; o ator é o papel que vários personagens podem encarnar.",
		},
		{
			termo: "agente",
			diferenca:
				"O personagem é ilustração; o agente decide e age numa simulação.",
		},
	],
	historia: [
		{
			termo: "caso_de_uso",
			diferenca:
				"A história é uma ação de um ator; o caso de uso reúne as histórias de um mesmo assunto.",
		},
	],
	caso_de_uso: [
		{
			termo: "historia",
			diferenca:
				"O caso de uso é o conjunto; cada história dentro dele é uma ação de um ator.",
		},
	],
	cenario: [
		{
			termo: "fluxo",
			diferenca:
				"O cenário diz quais atores participam; o fluxo diz por quais estados o sistema passa.",
		},
		{
			termo: "elenco",
			diferenca:
				"O cenário reúne atores, que são papéis; o elenco reúne personagens, que são pessoas fictícias.",
		},
	],
	fluxo: [
		{
			termo: "cenario",
			diferenca:
				"O fluxo é a sequência de estados; o cenário é quem participa num modo de operação.",
		},
	],
	elenco: [
		{
			termo: "cenario",
			diferenca:
				"O elenco é o conjunto de personagens; o cenário é a composição de atores de um modo de operação.",
		},
	],
	superficie: [
		{
			termo: "sistema",
			diferenca:
				"A superfície é só o meio de uso; as regras são do sistema e valem em todas as superfícies.",
		},
	],
	estacao: [
		{
			termo: "etapa",
			diferenca:
				"A estação mede a história na linha inteira; a etapa mede a história dentro de uma superfície.",
		},
	],
	etapa: [
		{
			termo: "estacao",
			diferenca:
				"A etapa pertence ao ramo de uma superfície; a estação pertence à linha de produção da história.",
		},
	],
	contrato: [
		{
			termo: "especificado",
			diferenca:
				"Especificado é o texto escrito; contrato é esse texto já expresso em tipos e testes no código.",
		},
	],
	memoria: [
		{
			termo: "backend",
			diferenca:
				"Em memória a prova dispensa infraestrutura; no backend ela corre contra o serviço real.",
		},
	],
	provada: [
		{
			termo: "ponta-a-ponta",
			diferenca:
				"Provada exercita a superfície isolada; ponta a ponta a exercita com o sistema inteiro.",
		},
	],
	versao: [
		{
			termo: "proposta_de_alteracao",
			diferenca:
				"A versão está fechada e aceita; a proposta de alteração ainda espera decisão.",
		},
	],
	parte: [
		{
			termo: "ator",
			diferenca:
				"A parte responde pela especificação; o ator age dentro do sistema especificado.",
		},
		{
			termo: "responsavel",
			diferenca:
				"A parte é o lado inteiro; o responsável é quem, dentro dela, decide um tipo de alteração.",
		},
	],
	responsavel: [
		{
			termo: "parte",
			diferenca:
				"O responsável decide por um tipo de alteração; a parte é o lado a que ele pertence.",
		},
	],
	rejeitar: [
		{
			termo: "ajustar",
			diferenca:
				"Rejeitar encerra a proposta; ajustar a devolve para voltar corrigida.",
		},
	],
};
