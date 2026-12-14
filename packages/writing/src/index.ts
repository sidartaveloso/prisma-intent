/**
 * # @prisma-intent/writing
 *
 * Escrita por intenção: o documento declara as partes e o que cada uma
 * promete, a sessão de escrita marca o texto com as tags do core, e a
 * conferência diz, parte por parte, se a intenção foi cumprida, não foi ou
 * está por confirmar (pacote OpenTask 2026-000004).
 *
 * Depende só do core e do `@prisma-intent/tags`. Não tem interface e não chama
 * modelo de linguagem: o reconhecedor, o avaliador e o gerador entram como
 * parâmetro.
 */

export type { CasoDoContrato } from "./contrato.ts";
export { casosDoContrato } from "./contrato.ts";
export type {
	Achado,
	AlvoDaDuvida,
	Avaliador,
	ChaveDaParte,
	ConferenciaDaParte,
	ContextoNoCursor,
	DeclaracaoDaParte,
	DescumprimentoDaParte,
	Duvida,
	EstadoDaSessao,
	FabricaDeSessao,
	Faixa,
	FalhaDaIntencao,
	FalhaDaSessao,
	FalhaDeAbertura,
	Gerador,
	ModeloDoDocumento,
	ObjetoDeclarado,
	Parecer,
	ParecerRegistrado,
	ParteAEnvolver,
	ParteDoModelo,
	ParteNaFaixa,
	ParteNaPilha,
	PedidoDeParecer,
	Prontidao,
	Reconhecedor,
	ResultadoDaAbertura,
	ResultadoDaOperacao,
	SessaoDeEscrita,
	Sugestao,
	SugestaoRecusada,
	TagNaFaixa,
} from "./escrita.types.ts";
export type { AtributoDaIntencao, IntencaoNosAtributos } from "./intencao.ts";
export {
	ATRIBUTOS_DA_INTENCAO,
	atributosDaParte,
	parteDosAtributos,
} from "./intencao.ts";
export { definirModelo } from "./modelo.ts";
export { avaliarCom, gerarCom, sugerirCom } from "./portas.ts";
export { abrirSessao, criarSessao, fabricaDeSessao } from "./sessao.ts";
