/**
 * O pacote depende só do core e do `@prisma-intent/tags`. Não conhece
 * especialização, não traz biblioteca de interface e não chama modelo de
 * linguagem.
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { test } from "node:test";

const raiz = resolve(import.meta.dirname, "..");
const fontes = readdirSync(join(raiz, "src"), { withFileTypes: true })
	.filter((entrada) => entrada.isFile())
	.map((entrada) => join(entrada.parentPath, entrada.name));

/** O fonte sem os comentários de bloco, que trazem exemplos com `import`. */
const semComentarios = (arquivo: string) =>
	readFileSync(arquivo, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

test("package.json: só o core e o tags", () => {
	const pacote = JSON.parse(readFileSync(join(raiz, "package.json"), "utf8"));
	assert.deepEqual(Object.keys(pacote.dependencies).sort(), [
		"@prisma-intent/core",
		"@prisma-intent/tags",
	]);
	assert.equal(pacote.peerDependencies, undefined);
});

test("src/: todo import é relativo, do core ou do tags", () => {
	const especificador =
		/(?:import|export)[^"';]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']/g;
	for (const arquivo of fontes)
		for (const [, estatico, dinamico] of semComentarios(arquivo).matchAll(
			especificador,
		)) {
			const alvo = estatico ?? dinamico ?? "";
			assert.ok(
				alvo.startsWith("./") ||
					alvo === "@prisma-intent/core" ||
					alvo === "@prisma-intent/tags",
				`${relative(raiz, arquivo)} importa ${alvo}`,
			);
		}
});

test("o tags não depende deste pacote, nem o core", () => {
	for (const nome of ["core", "tags"]) {
		const pacote = JSON.parse(
			readFileSync(resolve(raiz, "..", nome, "package.json"), "utf8"),
		);
		assert.ok(
			!Object.keys({
				...pacote.dependencies,
				...pacote.devDependencies,
			}).includes("@prisma-intent/writing"),
			nome,
		);
	}
});
