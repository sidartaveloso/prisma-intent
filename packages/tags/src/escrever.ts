/**
 * Escrita da marcação: trechos do core para texto com diretivas de texto do
 * CommonMark, e partes para diretivas de bloco, na forma canônica.
 *
 * A forma canônica é a do `mdast-util-to-markdown` com o `mdast-util-directive`:
 * o id em `#id`, os outros atributos em ordem alfabética, cada valor entre
 * aspas, e o escape do CommonMark (`\:`, `\[`, `&#x20;`) onde o texto livre
 * seria lido como marcação ou perderia espaço. A parte sai entre duas cercas,
 * cada uma na sua linha, com uma linha vazia entre ela e o que vem antes e
 * depois; a cerca da parte de fora leva um dois-pontos a mais que a maior das
 * de dentro.
 */
import type { Tag, Trecho } from "@prisma-intent/core";
import type { Paragraph, PhrasingContent, Root } from "mdast";
import {
	type ContainerDirective,
	directiveToMarkdown,
	type TextDirective,
} from "mdast-util-directive";
import { toMarkdown } from "mdast-util-to-markdown";
import { NOME_DO_TIPO } from "./nomes.ts";
import type { Conteudo, ParteNoTexto } from "./tipos.ts";

/** Nome de atributo de diretiva, como em HTML. */
const NOME_DO_ATRIBUTO = /^[A-Za-z_:][A-Za-z0-9_.:-]*$/;

/**
 * `:` seguido de letra ou dígito é escapado sempre. O `mdast-util-directive`
 * condiciona o escape a não haver `:` antes, e o `mdast-util-to-markdown`, ao
 * ver o caractere anterior escapado, pula o escape: `_:isto` saía `\_:isto`,
 * que se lê como tag. Um padrão sem condição anterior desliga esse atalho.
 */
const DOIS_PONTOS_ANTES_DE_NOME = {
	character: ":",
	after: "[^\\s\\p{P}\\p{S}]",
	inConstruct: "phrasing",
	unicode: true,
} as const;

/** Linha vazia: encerra o parágrafo, e com ele a diretiva. */
const LINHA_VAZIA = /\n[ \t]*\n/;

/**
 * O que não tem escrita como diretiva: tipo que não é nome de diretiva, id
 * vazio, atributo `id` ou `class` (têm forma própria), nome que não é de
 * atributo e valor com linha vazia.
 */
function conferirEscrevivel(tag: Tag, forma: "tag" | "parte"): void {
	const recusar = (motivo: string) => {
		throw new RangeError(
			`${forma} de ${tag.tipo} sem escrita como diretiva: ${motivo}`,
		);
	};
	// Na cerca da parte a quebra de linha do valor sai como referência (`&#xA;`).
	const comLinhaVazia = (valor: string) =>
		forma === "tag" && LINHA_VAZIA.test(valor);
	if (!NOME_DO_TIPO.test(tag.tipo)) recusar("o tipo não é nome de diretiva");
	if (tag.id === "") recusar("id vazio");
	if (comLinhaVazia(tag.id)) recusar("id com linha vazia");
	for (const [nome, valor] of Object.entries(tag.atributos)) {
		if (nome === "id" || nome === "class" || !NOME_DO_ATRIBUTO.test(nome))
			recusar(`atributo ${nome}`);
		if (comLinhaVazia(valor)) recusar(`atributo ${nome} com linha vazia`);
	}
}

/** O id em `#id` e os outros atributos em ordem alfabética. */
function atributosDaDiretiva(tag: Tag): Record<string, string | undefined> {
	const nomes = Object.keys(tag.atributos).sort();
	return {
		id: tag.id,
		...Object.fromEntries(nomes.map((nome) => [nome, tag.atributos[nome]])),
	};
}

function emDiretiva(tag: Trecho & object): TextDirective {
	conferirEscrevivel(tag, "tag");
	return {
		type: "textDirective",
		name: tag.tipo,
		attributes: atributosDaDiretiva(tag),
		children: tag.rotulo === "" ? [] : [{ type: "text", value: tag.rotulo }],
	};
}

function emDiretivaDeBloco(parte: ParteNoTexto): ContainerDirective {
	conferirEscrevivel(parte, "parte");
	return {
		type: "containerDirective",
		name: parte.tipo,
		attributes: atributosDaDiretiva(parte),
		children: emBlocos(parte.conteudo),
	};
}

/**
 * Os blocos de um conteúdo: cada parte é um bloco, e os trechos entre as
 * partes viram parágrafos. Trecho sem texto não deixa parágrafo vazio.
 */
function emBlocos(
	conteudo: readonly Conteudo[],
): (Paragraph | ContainerDirective)[] {
	const blocos: (Paragraph | ContainerDirective)[] = [];
	let seguidos: Trecho[] = [];
	const fecharParagrafos = () => {
		blocos.push(
			...emParagrafos(seguidos).filter(
				(paragrafo) => paragrafo.children.length > 0,
			),
		);
		seguidos = [];
	};
	for (const item of conteudo) {
		if (typeof item === "string" || !("conteudo" in item)) {
			seguidos.push(item);
			continue;
		}
		fecharParagrafos();
		blocos.push(emDiretivaDeBloco(item));
	}
	fecharParagrafos();
	return blocos;
}

/**
 * Escreve trechos e partes como texto com tags, na forma canônica.
 *
 * Inversa de `lerMarcacao`: `lerMarcacao(escreverMarcacao(conteudo), catalogo,
 * partes)` devolve o mesmo conteúdo quando ele não tem texto vazio nem dois
 * textos seguidos (a forma que a leitura produz) e as tags e as partes passam
 * nos registros.
 *
 * Recusa, com `RangeError`, a tag e a parte que não têm escrita como
 * diretiva: tipo que não é nome de diretiva, id vazio e atributo `id`, `class`
 * ou com nome que não é de atributo.
 *
 * @example
 * escreverMarcacao(["Assina ", { tipo: "parte", id: "locadora",
 *   atributos: { atributo: "nome" }, rotulo: "a locadora" }, "."])
 * // 'Assina :parte[a locadora]{#locadora atributo="nome"}.'
 *
 * @example
 * escreverMarcacao([{ tipo: "prefacio", id: "prefacio", atributos: {},
 *   conteudo: ["Escrito em 2020."] }])
 * // ':::prefacio{#prefacio}\nEscrito em 2020.\n:::'
 */
export function escreverMarcacao<TTag extends Tag, TParte extends Tag = never>(
	conteudo: readonly Conteudo<TTag, TParte>[],
): string {
	const blocos = emBlocos(conteudo);
	const arvore: Root = {
		type: "root",
		children:
			blocos.length > 0 ? blocos : [{ type: "paragraph", children: [] }],
	};
	const saida = toMarkdown(arvore, {
		extensions: [directiveToMarkdown()],
		unsafe: [DOIS_PONTOS_ANTES_DE_NOME],
	});
	return saida.endsWith("\n") ? saida.slice(0, -1) : saida;
}

/**
 * Separa os trechos em parágrafos onde o texto tem uma linha vazia (`\n\n`),
 * para que um documento longo continue legível na forma canônica. A leitura
 * devolve a linha vazia entre parágrafos como texto. Onde a separação deixaria
 * um parágrafo vazio, a linha vazia fica no texto, escrita com `&#xA;`.
 */
function emParagrafos(trechos: readonly Trecho[]): Paragraph[] {
	const paragrafos: Paragraph[] = [];
	let atual: PhrasingContent[] = [];
	const acrescentar = (texto: string) => {
		if (texto === "") return;
		const ultimo = atual.at(-1);
		if (ultimo?.type === "text") ultimo.value += texto;
		else atual.push({ type: "text", value: texto });
	};
	trechos.forEach((trecho, posicao) => {
		if (typeof trecho !== "string") {
			atual.push(emDiretiva(trecho));
			return;
		}
		const partes = trecho.split("\n\n");
		const haMaisDepois = posicao < trechos.length - 1;
		partes.forEach((parte, indice) => {
			if (indice > 0) {
				const resta = partes.slice(indice).join("") !== "" || haMaisDepois;
				if (atual.length > 0 && resta) {
					paragrafos.push({ type: "paragraph", children: atual });
					atual = [];
				} else acrescentar("\n\n");
			}
			acrescentar(parte);
		});
	});
	if (atual.length > 0 || paragrafos.length === 0)
		paragrafos.push({ type: "paragraph", children: atual });
	return paragrafos;
}
