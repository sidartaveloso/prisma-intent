/**
 * Os tipos da escrita por intenção (pacote OpenTask 2026-000004): o modelo do
 * documento, o estado da sessão de escrita, o que cada operação devolve, a
 * conferência de cada parte, o contexto no cursor e as portas.
 *
 * `SessaoDeEscrita` é o contrato. A implementação deste pacote é
 * `criarSessao` e `abrirSessao`; quem implementar de outro jeito prova que se
 * comporta igual com `casosDoContrato`.
 */
import type {
	AtributosDaTag,
	Descumprimento,
	InformacaoPrometida,
	InformacaoVedada,
	ParteDeDocumento,
	PeloMenosUm,
	Procedencia,
	Redacao,
	RegistroDeTipos,
	ResultadoDaConferencia,
	Tag,
} from "@prisma-intent/core";
import type { FalhaDeMarcacao } from "@prisma-intent/tags";

/**
 * Um pedaço do texto da sessão: de `inicio` até antes de `fim`, em unidades de
 * `string` do JavaScript. Com `inicio` igual a `fim`, é um ponto do texto.
 */
export interface Faixa {
	inicio: number;
	fim: number;
}

/** O que identifica uma parte no documento: o tipo e o id dela. */
export interface ChaveDaParte {
	tipo: string;
	id: string;
}

/** Uma parte que o modelo do documento declara, com a intenção dela. */
export type ParteDoModelo<
	TTipos extends RegistroDeTipos = RegistroDeTipos,
	TTipoDeParte extends string = string,
> = {
	tipo: TTipoDeParte;
	id: string;
	parte: ParteDeDocumento<TTipos>;
};

/**
 * O modelo do documento: o contrato que o texto tem a cumprir, declarado por
 * quem constrói a escrita, antes de a pessoa escrever.
 */
export interface ModeloDoDocumento<
	TTipos extends RegistroDeTipos = RegistroDeTipos,
	TTiposDeParte extends RegistroDeTipos = RegistroDeTipos,
> {
	/** Os tipos das tags que o texto pode ter. */
	tipos: TTipos;
	/** Os tipos das partes que o texto pode ter, as do modelo e as do texto. */
	tiposDeParte: TTiposDeParte;
	/**
	 * As partes com a intenção declarada no modelo. O texto precisa ter cada
	 * uma: a que falta aparece na conferência como não cumprida.
	 */
	partes: readonly ParteDoModelo<TTipos, keyof TTiposDeParte & string>[];
	/**
	 * O que o parecer de uma intenção persuasiva faz com a prontidão:
	 * `aconselha` (a parte sem parecer, ou com parecer contrário, não impede) ou
	 * `impede`.
	 */
	parecer: "aconselha" | "impede";
}

/**
 * Onde a intenção da parte foi declarada: no modelo, por quem constrói a
 * escrita, ou no texto, por quem escreve.
 */
export type DeclaracaoDaParte =
	| { declarada: "no_modelo" }
	| { declarada: "no_texto"; parte: ParteDeDocumento };

/** Uma parte no texto da sessão: a faixa que envolve e as partes de dentro. */
export type ParteNaFaixa = ChaveDaParte & {
	faixa: Faixa;
	/** Os atributos da parte que não são da intenção. Sem eles, o objeto é vazio. */
	atributos: AtributosDaTag;
	/** As partes diretamente dentro dela, na ordem do texto. */
	partes: readonly ParteNaFaixa[];
} & DeclaracaoDaParte;

/** Uma tag no texto da sessão: o rótulo dela é o texto da faixa. */
export interface TagNaFaixa {
	faixa: Faixa;
	tag: Tag;
}

/** Uma proposta de tag, à espera de ser aceita ou recusada. */
export interface Sugestao {
	id: string;
	faixa: Faixa;
	tag: Tag;
}

/** Uma sugestão recusada: o mesmo tipo não volta a ser sugerido na mesma faixa. */
export interface SugestaoRecusada {
	faixa: Faixa;
	tipo: string;
}

/** Sobre o que é uma dúvida. */
export type AlvoDaDuvida =
	| { alcance: "documento" }
	| { alcance: "faixa"; faixa: Faixa };

/** Uma dúvida de quem escreve, aberta ou respondida. */
export type Duvida = {
	id: string;
	pergunta: Redacao;
	sobre: AlvoDaDuvida;
} & ({ estado: "aberta" } | { estado: "respondida"; resposta: Redacao });

/** O parecer de um avaliador, pessoa ou modelo de linguagem, sobre uma intenção persuasiva. */
export interface Parecer {
	parte: ChaveDaParte;
	parecer: "cumpre" | "nao_cumpre";
	/** Por que o avaliador concluiu assim. */
	justificativa: Redacao;
	/** De onde o parecer veio. */
	procedencia: Procedencia;
}

/** O parecer guardado na sessão, com o texto da parte que ele avaliou. */
export type ParecerRegistrado = Parecer & {
	/** O texto da parte quando o parecer foi dado. Se o texto muda, o parecer deixa de valer. */
	texto: string;
};

/** O estado de uma sessão de escrita. É um valor: nenhuma operação o altera. */
export interface EstadoDaSessao {
	/** O texto corrido: cada tag pelo rótulo, sem as cercas das partes. */
	texto: string;
	/** As tags, na ordem do texto, sem sobreposição e sem faixa vazia. */
	tags: readonly TagNaFaixa[];
	/** As partes de fora, na ordem do texto, cada uma com as de dentro. */
	partes: readonly ParteNaFaixa[];
	sugestoes: readonly Sugestao[];
	recusadas: readonly SugestaoRecusada[];
	duvidas: readonly Duvida[];
	pareceres: readonly ParecerRegistrado[];
}

/** O objeto que as tags do texto citam, com a ficha que as citações formam. */
export interface ObjetoDeclarado {
	tipo: string;
	id: string;
	/** Os atributos das tags que o citam; de cada atributo, vale a primeira citação. */
	ficha: AtributosDaTag;
	/** Onde o texto o cita, na ordem. */
	citacoes: PeloMenosUm<Faixa>;
}

/** A parte a envolver uma faixa: uma do modelo, ou uma que declara a intenção ali. */
export type ParteAEnvolver = ChaveDaParte & {
	atributos: AtributosDaTag;
} & DeclaracaoDaParte;

/** Por que uma operação da sessão foi recusada. */
export type FalhaDaSessao =
	/** A faixa não cabe no texto, tem o fim antes do início ou é vazia onde não pode. */
	| { falha: "faixa_invalida"; faixa: Faixa }
	/** Já há uma tag na faixa, ou em parte dela. */
	| { falha: "tag_sobreposta"; faixa: Faixa; sobre: Faixa }
	/** Não há tag exatamente nessa faixa. */
	| { falha: "tag_inexistente"; faixa: Faixa }
	/** A tag ou a parte não passa no registro de tipos. */
	| { falha: "marcacao_recusada"; falhas: PeloMenosUm<FalhaDeMarcacao> }
	/** A tag ou a parte não tem escrita como diretiva. */
	| { falha: "sem_escrita"; motivo: Redacao }
	/** A faixa pega uma parte pela metade. */
	| { falha: "faixa_cruza_parte"; faixa: Faixa; parte: ChaveDaParte }
	/** A faixa da parte pega uma tag pela metade, ou fica dentro dela. */
	| { falha: "faixa_cruza_tag"; faixa: Faixa; tag: Faixa }
	/** O id já é de um objeto de outro tipo. */
	| {
			falha: "objeto_com_outro_tipo";
			id: string;
			tipo: string;
			declarado: string;
	  }
	/** Essa sugestão já foi recusada nessa faixa. */
	| { falha: "sugestao_ja_recusada"; faixa: Faixa; tipo: string }
	| { falha: "sugestao_inexistente"; id: string }
	| { falha: "duvida_inexistente"; id: string }
	| { falha: "duvida_ja_respondida"; id: string }
	/** O documento já tem uma parte com esse tipo e esse id. */
	| { falha: "parte_repetida"; parte: ChaveDaParte }
	/** A parte foi dada como do modelo, e o modelo não a declara. */
	| { falha: "parte_fora_do_modelo"; parte: ChaveDaParte }
	/** A parte declara a intenção no texto, e o modelo já a declara. */
	| { falha: "parte_ja_declarada_no_modelo"; parte: ChaveDaParte }
	/** O texto não tem essa parte. */
	| { falha: "parte_inexistente"; parte: ChaveDaParte }
	/** O parecer é para intenção persuasiva; a funcional se confere sozinha. */
	| { falha: "parecer_de_parte_funcional"; parte: ChaveDaParte }
	| { falha: "nada_a_desfazer" }
	| { falha: "nada_a_refazer" };

/** O que cada operação da sessão devolve: a sessão seguinte, ou a falha. */
export type ResultadoDaOperacao =
	| { resultado: "feito"; sessao: SessaoDeEscrita }
	| { resultado: "recusado"; falha: FalhaDaSessao };

/** O que pode faltar ou sobrar nos atributos que declaram a intenção no texto. */
export type FalhaDaIntencao =
	/** Falta um atributo que a natureza da intenção exige. */
	| { falha: "atributo_ausente"; atributo: string }
	/** O atributo não cabe na natureza declarada, como o critério na persuasiva. */
	| { falha: "atributo_sem_cabimento"; atributo: string }
	/** `promete` ou `veda` aponta para tipo ou atributo que o registro não tem. */
	| {
			falha: "informacao_fora_do_registro";
			atributo: "promete" | "veda";
			valor: string;
	  };

/** Por que um texto marcado não abre uma sessão. */
export type FalhaDeAbertura =
	/** A marcação foi recusada pelo `@prisma-intent/tags`. */
	| { falha: "marcacao_recusada"; falhas: PeloMenosUm<FalhaDeMarcacao> }
	/** A tag não tem rótulo: não marca texto nenhum. */
	| { falha: "tag_sem_texto"; tag: Tag }
	/** O mesmo id é citado com dois tipos que exigem objeto declarado. */
	| {
			falha: "objeto_com_outro_tipo";
			id: string;
			tipo: string;
			declarado: string;
	  }
	| { falha: "parte_repetida"; parte: ChaveDaParte }
	/** A parte não está no modelo e não declara a intenção nos atributos. */
	| { falha: "parte_sem_intencao"; parte: ChaveDaParte }
	/** A parte está no modelo e declara a intenção também nos atributos. */
	| { falha: "parte_ja_declarada_no_modelo"; parte: ChaveDaParte }
	/** Os atributos da parte não formam uma intenção. */
	| {
			falha: "intencao_recusada";
			parte: ChaveDaParte;
			falhas: PeloMenosUm<FalhaDaIntencao>;
	  };

/** O que abrir um texto marcado devolve: a sessão, ou as falhas. */
export type ResultadoDaAbertura =
	| { resultado: "aberta"; sessao: SessaoDeEscrita }
	| { resultado: "recusada"; falhas: PeloMenosUm<FalhaDeAbertura> };

/**
 * Por que a parte não cumpriu: o prometido que falta, o vedado que apareceu,
 * a parte do modelo que o texto não tem, ou o parecer contrário do avaliador.
 */
export type DescumprimentoDaParte =
	| Descumprimento
	| { descumprimento: "ausente" }
	| {
			descumprimento: "parecer";
			justificativa: Redacao;
			procedencia: Procedencia;
	  };

/** A conferência de uma parte: só a promessa dela, contra o texto dela. */
export interface ConferenciaDaParte {
	parte: ChaveDaParte;
	declarada: "no_modelo" | "no_texto";
	resultado: ResultadoDaConferencia<DescumprimentoDaParte>;
	/** Se este resultado impede a prontidão do documento. */
	impedeAProntidao: boolean;
}

/** Se o documento está pronto: nenhuma parte com promessa por cumprir que impeça. */
export type Prontidao =
	| { prontidao: "pronto" }
	| { prontidao: "pendente"; impedem: PeloMenosUm<ConferenciaDaParte> };

/** Uma parte aberta no cursor, com a intenção dela. */
export type ParteNaPilha = ChaveDaParte & {
	declarada: "no_modelo" | "no_texto";
	parte: ParteDeDocumento;
};

/**
 * O que um gerador de texto recebe: onde o cursor está, para que cada parte
 * aberta existe e o que ainda falta dizer.
 */
export interface ContextoNoCursor {
	posicao: number;
	/** As partes abertas no cursor, da mais ampla à mais interna. A intenção soma. */
	pilha: readonly ParteNaPilha[];
	/** Os objetos que o documento já declarou. */
	objetos: readonly ObjetoDeclarado[];
	/** O que a parte mais interna prometeu e o texto dela ainda não tem. */
	falta: readonly InformacaoPrometida[];
	/** O que não pode ser revelado ali: o vedado de todas as partes da pilha. */
	vedado: readonly InformacaoVedada[];
}

/**
 * A sessão de escrita. É um valor: cada operação devolve a sessão seguinte, ou
 * a falha, e a sessão em que foi chamada segue como estava.
 */
export interface SessaoDeEscrita {
	readonly modelo: ModeloDoDocumento;
	readonly estado: EstadoDaSessao;

	/** Troca o texto da faixa. Com a faixa vazia, insere. */
	escrever(faixa: Faixa, texto: string): ResultadoDaOperacao;
	/** Marca a faixa com a tag. O rótulo é o texto da faixa. */
	marcar(faixa: Faixa, tag: Tag): ResultadoDaOperacao;
	/** Tira a tag que está exatamente na faixa. O texto fica. */
	desmarcar(faixa: Faixa): ResultadoDaOperacao;
	/** Abre uma parte em volta da faixa. Com a faixa vazia, a parte começa vazia. */
	envolver(faixa: Faixa, parte: ParteAEnvolver): ResultadoDaOperacao;

	/** Propõe uma tag para a faixa, sem marcar. */
	sugerir(faixa: Faixa, tag: Tag): ResultadoDaOperacao;
	/** Aceita a sugestão: marca a faixa. */
	aceitar(id: string): ResultadoDaOperacao;
	/** Recusa a sugestão: ela não volta na mesma faixa. */
	recusar(id: string): ResultadoDaOperacao;

	/** Registra uma dúvida. */
	duvidar(pergunta: Redacao, sobre: AlvoDaDuvida): ResultadoDaOperacao;
	/** Responde uma dúvida aberta. */
	responder(id: string, resposta: Redacao): ResultadoDaOperacao;

	/** Guarda o parecer de um avaliador sobre uma parte de intenção persuasiva. */
	registrarParecer(parecer: Parecer): ResultadoDaOperacao;

	desfazer(): ResultadoDaOperacao;
	refazer(): ResultadoDaOperacao;

	/** Os objetos que as tags do texto citam, com a ficha de cada um. */
	objetos(): readonly ObjetoDeclarado[];
	/** A conferência de cada parte: as do texto, na ordem, e as do modelo que faltam. */
	conferir(): readonly ConferenciaDaParte[];
	prontidao(): Prontidao;
	/** O contexto no cursor. A posição fora do texto vale como a ponta mais próxima. */
	contextoEm(posicao: number): ContextoNoCursor;
	/** O texto marcado, na forma canônica do `@prisma-intent/tags`. */
	marcacao(): string;
}

/** Quem constrói sessões: é o que a suíte de contrato recebe. */
export interface FabricaDeSessao {
	/** Uma sessão sem texto. */
	criar(modelo: ModeloDoDocumento): SessaoDeEscrita;
	/** Uma sessão a partir de um texto marcado. */
	abrir(modelo: ModeloDoDocumento, marcado: string): ResultadoDaAbertura;
}

/** Um dado achado no texto por um reconhecedor. */
export interface Achado {
	faixa: Faixa;
	tag: Tag;
}

/** Porta: acha dados no texto. */
export type Reconhecedor = (
	texto: string,
) => readonly Achado[] | Promise<readonly Achado[]>;

/** O que o avaliador recebe: a parte, a intenção dela e o texto que ela envolve. */
export interface PedidoDeParecer {
	parte: ChaveDaParte;
	intencao: ParteDeDocumento;
	texto: string;
}

/** Porta: dá o parecer de uma intenção persuasiva. */
export type Avaliador = (
	pedido: PedidoDeParecer,
) => Omit<Parecer, "parte"> | Promise<Omit<Parecer, "parte">>;

/** Porta: propõe texto a partir do contexto no cursor. */
export type Gerador = (
	contexto: ContextoNoCursor,
) => Redacao | Promise<Redacao>;
