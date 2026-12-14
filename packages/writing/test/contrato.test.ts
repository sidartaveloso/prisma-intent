/**
 * A suíte de contrato exportada, rodada contra a implementação do próprio
 * pacote.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { casosDoContrato, fabricaDeSessao } from "../src/index.ts";

const casos = casosDoContrato(fabricaDeSessao);

for (const caso of casos) test(caso.nome, caso.rodar);

test("a suíte acusa a implementação que se comporta diferente", () => {
	const quebrada = {
		...fabricaDeSessao,
		criar: (...argumentos: Parameters<typeof fabricaDeSessao.criar>) => {
			const sessao = fabricaDeSessao.criar(...argumentos);
			return { ...sessao, desfazer: sessao.refazer, objetos: () => [] };
		},
	};
	const reprovados = casosDoContrato(quebrada).filter((caso) => {
		try {
			caso.rodar();
			return false;
		} catch {
			return true;
		}
	});
	assert.ok(reprovados.length >= 1, "nenhum caso acusou");
	assert.ok(reprovados.length < casos.length, "todos os casos acusaram");
});
