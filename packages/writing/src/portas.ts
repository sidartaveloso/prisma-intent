/**
 * As portas: o reconhecedor, o avaliador e o gerador entram como parâmetro. O
 * pacote não traz nenhum e não chama modelo de linguagem.
 */
import type { Redacao } from "@prisma-intent/core";
import { intencaoDe } from "./conferencia.ts";
import { mesmaParte } from "./documento.ts";
import type {
	Achado,
	Avaliador,
	ChaveDaParte,
	ContextoNoCursor,
	FalhaDaSessao,
	Gerador,
	Reconhecedor,
	SessaoDeEscrita,
} from "./escrita.types.ts";
import { todasAsPartes } from "./faixas.ts";

/**
 * Pede ao reconhecedor os dados do texto e sugere cada um. O achado que a
 * sessão recusa (tag sobreposta, sugestão já recusada) volta em `recusados`.
 */
export async function sugerirCom(
	sessao: SessaoDeEscrita,
	reconhecedor: Reconhecedor,
): Promise<{
	sessao: SessaoDeEscrita;
	recusados: readonly { achado: Achado; falha: FalhaDaSessao }[];
}> {
	let atual = sessao;
	const recusados: { achado: Achado; falha: FalhaDaSessao }[] = [];
	for (const achado of await reconhecedor(sessao.estado.texto)) {
		const sugerido = atual.sugerir(achado.faixa, achado.tag);
		if (sugerido.resultado === "feito") atual = sugerido.sessao;
		else recusados.push({ achado, falha: sugerido.falha });
	}
	return { sessao: atual, recusados };
}

/**
 * Pede ao avaliador o parecer de cada parte que a conferência deixou a
 * confirmar e o guarda na sessão, com a procedência.
 */
export async function avaliarCom(
	sessao: SessaoDeEscrita,
	avaliador: Avaliador,
): Promise<{ sessao: SessaoDeEscrita; avaliadas: readonly ChaveDaParte[] }> {
	let atual = sessao;
	const avaliadas: ChaveDaParte[] = [];
	const partes = todasAsPartes(sessao.estado.partes);
	for (const conferencia of sessao.conferir()) {
		if (conferencia.resultado.estado !== "a_confirmar") continue;
		const parte = partes.find((dada) => mesmaParte(dada, conferencia.parte));
		const intencao =
			parte === undefined ? undefined : intencaoDe(sessao.modelo, parte);
		if (parte === undefined || intencao === undefined) continue;
		const parecer = await avaliador({
			parte: conferencia.parte,
			intencao,
			texto: sessao.estado.texto.slice(parte.faixa.inicio, parte.faixa.fim),
		});
		const registrado = atual.registrarParecer({
			...parecer,
			parte: conferencia.parte,
		});
		if (registrado.resultado !== "feito") continue;
		atual = registrado.sessao;
		avaliadas.push(conferencia.parte);
	}
	return { sessao: atual, avaliadas };
}

/**
 * Pede ao gerador um texto para o cursor, a partir do contexto. Não escreve:
 * quem chama decide o que fazer com a proposta.
 */
export async function gerarCom(
	sessao: SessaoDeEscrita,
	posicao: number,
	gerador: Gerador,
): Promise<{ contexto: ContextoNoCursor; proposta: Redacao }> {
	const contexto = sessao.contextoEm(posicao);
	return { contexto, proposta: await gerador(contexto) };
}
