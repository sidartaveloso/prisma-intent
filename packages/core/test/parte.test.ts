/**
 * A parte de documento, a intenção dela e o resultado da conferência
 * (task-020). O core define a forma; declarar as partes de um documento e
 * conferir contra o texto é de quem depende dele.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
	type Descumprimento,
	type GarantirExaustividade,
	type InformacaoPrometida,
	type InformacaoVedada,
	type IntencaoDaParte,
	type IntencaoPersuasiva,
	type ParteDeDocumento,
	type ResultadoDaConferencia,
	registrarTipos,
} from "../src/index.ts";

/** Um livro fictício: quem assina o prefácio, quando, e o desfecho que ele guarda. */
const tipos = registrarTipos({
	pessoa: {
		nome: "Pessoa",
		descricao: "Quem aparece no livro.",
		formaDoId: "^[a-z_]+$",
		declaracao: "exigida",
		atributos: {
			papel: {
				descricao: "O que a pessoa faz no livro.",
				valores: "enumerados",
				aceitos: ["autora", "prefaciadora"],
				presenca: "opcional",
			},
		},
	},
	data: {
		nome: "Data",
		descricao: "O id é a própria data.",
		formaDoId: "^\\d{4}-\\d{2}-\\d{2}$",
		declaracao: "dispensada",
		atributos: {},
	},
	desfecho: {
		nome: "Desfecho",
		descricao: "Como a história termina.",
		formaDoId: "^[a-z_]+$",
		declaracao: "exigida",
		atributos: {},
	},
});

type Prometida = InformacaoPrometida<typeof tipos>;
type Vedada = InformacaoVedada<typeof tipos>;

test("a intenção é persuasiva ou funcional, e só a funcional tem critério de sucesso", () => {
	const persuasiva: IntencaoDaParte = {
		natureza: "persuasiva",
		sentimento: "Curiosidade pelo que vem depois.",
		acao: "Virar a página.",
	};
	const funcional: IntencaoDaParte = {
		natureza: "funcional",
		proposito: "Dizer quem escreveu o prefácio e quando.",
		acao: "Localizar a prefaciadora e a data.",
		criterioDeSucesso: "A prefaciadora e a data estão marcadas no texto.",
	};
	const comCriterio: IntencaoDaParte = {
		natureza: "persuasiva",
		sentimento: "Curiosidade.",
		acao: "Virar a página.",
		// @ts-expect-error: a persuasiva não aceita critério de sucesso
		criterioDeSucesso: "A página foi virada.",
	};
	// @ts-expect-error: a funcional exige critério de sucesso
	const semCriterio: IntencaoDaParte = {
		natureza: "funcional",
		proposito: "Dizer quem escreveu.",
		acao: "Localizar a prefaciadora.",
	};
	// @ts-expect-error: a funcional não se troca pela persuasiva
	const trocada: IntencaoPersuasiva = funcional;
	// @ts-expect-error: não há intenção sem natureza
	const semNatureza: IntencaoDaParte = {
		sentimento: "Curiosidade.",
		acao: "Virar a página.",
	};
	assert.equal(persuasiva.natureza, "persuasiva");
	assert.equal(funcional.natureza, "funcional");
	assert.ok(comCriterio && semCriterio && trocada && semNatureza);
});

test("a natureza estreita a intenção para os campos dela", () => {
	const comoSeConfere = (intencao: IntencaoDaParte): string => {
		switch (intencao.natureza) {
			case "persuasiva":
				return intencao.sentimento;
			case "funcional":
				return intencao.criterioDeSucesso;
			default: {
				const _nenhuma: GarantirExaustividade<typeof intencao> = intencao;
				return _nenhuma;
			}
		}
	};
	assert.equal(
		comoSeConfere({
			natureza: "funcional",
			proposito: "x",
			acao: "y",
			criterioDeSucesso: "z",
		}),
		"z",
	);
	assert.equal(
		comoSeConfere({ natureza: "persuasiva", sentimento: "s", acao: "a" }),
		"s",
	);
});

test("a informação prometida aponta para tipo e atributo do registro", () => {
	const quando: Prometida = { alcance: "tipo", tipo: "data" };
	const quem: Prometida = {
		alcance: "atributo",
		tipo: "pessoa",
		atributo: "papel",
	};
	// @ts-expect-error: o registro não tem o tipo "editora"
	const tipoDeFora: Prometida = { alcance: "tipo", tipo: "editora" };
	const atributoDeFora: Prometida = {
		alcance: "atributo",
		tipo: "pessoa",
		// @ts-expect-error: "pessoa" não declara o atributo "idade"
		atributo: "idade",
	};
	const atributoDeOutroTipo: Prometida = {
		alcance: "atributo",
		tipo: "data",
		// @ts-expect-error: "data" não declara atributo nenhum
		atributo: "papel",
	};
	// @ts-expect-error: quem promete um atributo diz qual
	const semAtributo: Prometida = { alcance: "atributo", tipo: "pessoa" };
	assert.deepEqual(
		[quando, quem].map((informacao) => informacao.tipo),
		["data", "pessoa"],
	);
	assert.ok(tipoDeFora && atributoDeFora && atributoDeOutroTipo && semAtributo);
});

test("a informação vedada aponta para o mesmo registro", () => {
	const desfecho: Vedada = { alcance: "tipo", tipo: "desfecho" };
	const papel: Vedada = {
		alcance: "atributo",
		tipo: "pessoa",
		atributo: "papel",
	};
	// @ts-expect-error: o registro não tem o tipo "editora"
	const tipoDeFora: Vedada = { alcance: "tipo", tipo: "editora" };
	const atributoDeFora: Vedada = {
		alcance: "atributo",
		tipo: "desfecho",
		// @ts-expect-error: "desfecho" não declara atributo nenhum
		atributo: "papel",
	};
	assert.equal(desfecho.tipo, "desfecho");
	assert.equal(papel.tipo, "pessoa");
	assert.ok(tipoDeFora && atributoDeFora);
});

test("a parte leva motivação, intenção, informação prometida, informação vedada e pré-condição", () => {
	const prefacio: ParteDeDocumento<typeof tipos> = {
		motivacao: "Quem abre o livro decide aqui se segue lendo.",
		intencao: {
			natureza: "funcional",
			proposito: "Dizer quem escreveu o prefácio e quando.",
			acao: "Localizar a prefaciadora e a data.",
			criterioDeSucesso: "A prefaciadora e a data estão marcadas no texto.",
		},
		informacao: [
			{ alcance: "tipo", tipo: "data" },
			{ alcance: "atributo", tipo: "pessoa", atributo: "papel" },
		],
		informacaoVedada: [{ alcance: "tipo", tipo: "desfecho" }],
		precondicao: "exigida",
		fatoExterno: "Alguém aceitou escrever o prefácio.",
	};
	const dedicatoria: ParteDeDocumento<typeof tipos> = {
		motivacao: "O livro agradece a quem o tornou possível.",
		intencao: {
			natureza: "persuasiva",
			sentimento: "Proximidade com quem escreve.",
			acao: "Seguir para o primeiro capítulo.",
		},
		informacao: [],
		informacaoVedada: [],
		precondicao: "dispensada",
	};
	// @ts-expect-error: a pré-condição exigida diz qual é o fato externo
	const semFato: ParteDeDocumento<typeof tipos> = {
		motivacao: "x",
		intencao: { natureza: "persuasiva", sentimento: "s", acao: "a" },
		informacao: [],
		informacaoVedada: [],
		precondicao: "exigida",
	};
	const fatoSemExigencia: ParteDeDocumento<typeof tipos> = {
		motivacao: "x",
		intencao: { natureza: "persuasiva", sentimento: "s", acao: "a" },
		informacao: [],
		informacaoVedada: [],
		precondicao: "dispensada",
		// @ts-expect-error: pré-condição dispensada não tem fato externo
		fatoExterno: "y",
	};
	const promessaDeFora: ParteDeDocumento<typeof tipos> = {
		motivacao: "x",
		intencao: { natureza: "persuasiva", sentimento: "s", acao: "a" },
		// @ts-expect-error: a parte não promete tipo que o registro não tem
		informacao: [{ alcance: "tipo", tipo: "editora" }],
		informacaoVedada: [],
		precondicao: "dispensada",
	};
	// @ts-expect-error: não há parte sem intenção
	const semIntencao: ParteDeDocumento<typeof tipos> = {
		motivacao: "x",
		informacao: [],
		informacaoVedada: [],
		precondicao: "dispensada",
	};
	const vedacaoDeFora: ParteDeDocumento<typeof tipos> = {
		motivacao: "x",
		intencao: { natureza: "persuasiva", sentimento: "s", acao: "a" },
		informacao: [],
		// @ts-expect-error: a parte não veda tipo que o registro não tem
		informacaoVedada: [{ alcance: "tipo", tipo: "editora" }],
		precondicao: "dispensada",
	};
	// @ts-expect-error: a parte sem vedação diz que a lista é vazia
	const semVedacao: ParteDeDocumento<typeof tipos> = {
		motivacao: "x",
		intencao: { natureza: "persuasiva", sentimento: "s", acao: "a" },
		informacao: [],
		precondicao: "dispensada",
	};
	// a parte de um registro serve onde não se conhece o registro
	const qualquer: ParteDeDocumento = prefacio;
	assert.equal(prefacio.informacao.length, 2);
	assert.equal(prefacio.informacaoVedada.length, 1);
	assert.equal(dedicatoria.informacao.length, 0);
	assert.equal(qualquer.intencao.natureza, "funcional");
	assert.ok(semFato && fatoSemExigencia && promessaDeFora && semIntencao);
	assert.ok(vedacaoDeFora && semVedacao);
});

test("a conferência devolve cumprida, não cumprida com o que falta e o que excede, ou a confirmar com o porquê", () => {
	type Resultado = ResultadoDaConferencia<Descumprimento<typeof tipos>>;
	const cumprida: Resultado = { estado: "cumprida" };
	const naoCumprida: Resultado = {
		estado: "nao_cumprida",
		descumprimentos: [
			{
				descumprimento: "falta",
				informacao: { alcance: "tipo", tipo: "data" },
			},
			{
				descumprimento: "excede",
				informacao: { alcance: "tipo", tipo: "desfecho" },
			},
		],
	};
	const aConfirmar: Resultado = {
		estado: "a_confirmar",
		porque: "A intenção persuasiva espera o parecer de quem avalia.",
	};
	const semDescumprimento: Resultado = {
		estado: "nao_cumprida",
		// @ts-expect-error: não cumprida diz ao menos um descumprimento
		descumprimentos: [],
	};
	// @ts-expect-error: a confirmar diz por quê
	const semPorque: Resultado = { estado: "a_confirmar" };
	const cumpridaComDescumprimento: Resultado = {
		estado: "cumprida",
		// @ts-expect-error: cumprida não tem descumprimento
		descumprimentos: [
			{
				descumprimento: "falta",
				informacao: { alcance: "tipo", tipo: "data" },
			},
		],
	};
	const deFora: Resultado = {
		estado: "nao_cumprida",
		descumprimentos: [
			{
				descumprimento: "excede",
				// @ts-expect-error: o que excede sai do registro
				informacao: { alcance: "tipo", tipo: "editora" },
			},
		],
	};
	const semMotivo: Resultado = {
		estado: "nao_cumprida",
		// @ts-expect-error: o descumprimento diz se falta ou se excede
		descumprimentos: [{ informacao: { alcance: "tipo", tipo: "data" } }],
	};

	const resumir = (resultado: Resultado): string => {
		switch (resultado.estado) {
			case "cumprida":
				return "cumprida";
			case "nao_cumprida":
				return resultado.descumprimentos
					.map((item) => `${item.descumprimento} ${item.informacao.tipo}`)
					.join(", ");
			case "a_confirmar":
				return resultado.porque;
			default: {
				const _nenhum: GarantirExaustividade<typeof resultado> = resultado;
				return _nenhum;
			}
		}
	};
	assert.equal(resumir(cumprida), "cumprida");
	assert.equal(resumir(naoCumprida), "falta data, excede desfecho");
	assert.match(resumir(aConfirmar), /parecer/);
	assert.ok(semDescumprimento && semPorque && cumpridaComDescumprimento);
	assert.ok(deFora && semMotivo);
});

test("o descumprimento pode ser outro tipo, de quem confere outra coisa", () => {
	const resultado: ResultadoDaConferencia<"parecer_contrario"> = {
		estado: "nao_cumprida",
		descumprimentos: ["parecer_contrario"],
	};
	const semParametro: ResultadoDaConferencia = {
		estado: "nao_cumprida",
		descumprimentos: [
			{
				descumprimento: "falta",
				informacao: { alcance: "atributo", tipo: "pessoa", atributo: "papel" },
			},
		],
	};
	assert.equal(resultado.estado, "nao_cumprida");
	assert.equal(semParametro.estado, "nao_cumprida");
});
