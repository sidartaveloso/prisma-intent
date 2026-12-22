/**
 * A dependência é sempre `use-cases → core`, e o pacote não guarda dado de
 * sistema concreto.
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const esteArquivo = fileURLToPath(import.meta.url);

function arquivos(pasta: string): string[] {
	return readdirSync(join(raiz, pasta), {
		recursive: true,
		withFileTypes: true,
	})
		.filter((entrada) => entrada.isFile())
		.map((entrada) => join(entrada.parentPath, entrada.name));
}

const pacote = JSON.parse(readFileSync(join(raiz, "package.json"), "utf8"));

test("package.json: a única dependência é @prisma-intent/core", () => {
	assert.deepEqual(pacote.dependencies, {
		"@prisma-intent/core": "workspace:*",
	});
	assert.equal(pacote.peerDependencies, undefined);
	assert.equal(pacote.optionalDependencies, undefined);
	for (const nome of Object.keys(pacote.devDependencies ?? {})) {
		assert.ok(!nome.startsWith("@prisma-intent/"), `devDependency: ${nome}`);
	}
});

test("src/: todo import é relativo ou de @prisma-intent/core", () => {
	const especificador = /(?:import|export)[^"']*?from\s*["']([^"']+)["']/g;
	for (const arquivo of arquivos("src")) {
		const fonte = readFileSync(arquivo, "utf8");
		for (const [, alvo] of fonte.matchAll(especificador)) {
			assert.ok(
				alvo?.startsWith("./") || alvo === "@prisma-intent/core",
				`${relative(raiz, arquivo)} importa ${alvo}`,
			);
		}
	}
});

test("nenhum arquivo do pacote cita outra especialização como dependência", () => {
	for (const arquivo of [...arquivos("src"), ...arquivos("test")]) {
		if (arquivo === esteArquivo) continue;
		const fonte = readFileSync(arquivo, "utf8");
		assert.doesNotMatch(
			fonte,
			/@prisma-intent\/(work|educate|sales|funding)/,
			relative(raiz, arquivo),
		);
	}
});

test("nenhum nome vedado no pacote", (t) => {
	const expressao = process.env.PRISMA_NOMES_VEDADOS;
	if (!expressao) {
		t.skip("PRISMA_NOMES_VEDADOS não definida");
		return;
	}
	let vedados: RegExp;
	try {
		vedados = new RegExp(expressao, "i");
	} catch {
		throw new Error("PRISMA_NOMES_VEDADOS não é uma expressão regular válida");
	}
	const documentos = ["package.json", "README.md"].map((nome) =>
		join(raiz, nome),
	);
	for (const arquivo of [
		...arquivos("src"),
		...arquivos("test"),
		...documentos,
	]) {
		if (arquivo === esteArquivo) continue;
		const fonte = readFileSync(arquivo, "utf8");
		const achado = vedados.exec(fonte);
		if (achado) {
			const linha = fonte.slice(0, achado.index).split("\n").length;
			assert.fail(`${relative(raiz, arquivo)}:${linha} cita um nome vedado`);
		}
	}
});
