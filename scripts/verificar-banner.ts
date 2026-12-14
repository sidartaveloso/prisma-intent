/**
 * Confere o banner do README da raiz: o README abre com a imagem, por caminho
 * relativo, e a imagem é um PNG de 1280 × 420 com canal alfa e os cantos
 * transparentes.
 *
 * O GitHub não aplica CSS no Markdown: o canto arredondado tem de estar na
 * imagem. O PNG sai de `docs/banner.svg`, por `pnpm banner`.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { inflateSync } from "node:zlib";

const raiz = resolve(import.meta.dirname, "..");
const LARGURA = 1280;
const ALTURA = 420;
const ASSINATURA_DO_PNG = "89504e470d0a1a0a";
/** Tipo de cor 6 do PNG: vermelho, verde, azul e alfa. */
const RGBA = 6;

const falhas: string[] = [];

const primeiraLinha = readFileSync(resolve(raiz, "README.md"), "utf8").split(
	"\n",
)[0];
const imagem = /^!\[[^\]]+\]\(([^)]+)\)$/.exec(primeiraLinha ?? "")?.[1];
if (imagem === undefined)
	falhas.push("o README não abre com uma imagem com texto alternativo");
else if (/^([a-z]+:)?\/\//.test(imagem) || imagem.startsWith("/"))
	falhas.push(`o banner do README não é caminho relativo: ${imagem}`);
else {
	const png = readFileSync(resolve(raiz, imagem));
	if (png.subarray(0, 8).toString("hex") !== ASSINATURA_DO_PNG)
		falhas.push(`${imagem} não é PNG`);
	else {
		const largura = png.readUInt32BE(16);
		const altura = png.readUInt32BE(20);
		if (largura !== LARGURA || altura !== ALTURA)
			falhas.push(
				`${imagem} tem ${largura} × ${altura}, e não ${LARGURA} × ${ALTURA}`,
			);
		if (png[24] !== 8 || png[25] !== RGBA)
			falhas.push(`${imagem} não tem canal alfa de 8 bits`);
		else if (alfaDoPrimeiroPixel(png) !== 0)
			falhas.push(`${imagem} não tem o canto transparente`);
	}
}

/**
 * O alfa do pixel do canto de cima, à esquerda. Na primeira linha da imagem o
 * primeiro pixel não tem vizinho, e o filtro da linha o deixa como está.
 */
function alfaDoPrimeiroPixel(png: Buffer): number | undefined {
	const dados: Buffer[] = [];
	let posicao = 8;
	while (posicao < png.length) {
		const tamanho = png.readUInt32BE(posicao);
		if (png.toString("latin1", posicao + 4, posicao + 8) === "IDAT")
			dados.push(png.subarray(posicao + 8, posicao + 8 + tamanho));
		posicao += 12 + tamanho;
	}
	return inflateSync(Buffer.concat(dados))[4];
}

if (falhas.length > 0) {
	for (const falha of falhas) console.error(`❌ ${falha}`);
	process.exit(1);
}
console.log(`✅ banner do README: ${imagem}`);
