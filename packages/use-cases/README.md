# @prisma-intent/use-cases

**PRISMA Intent — especialização Use Cases.** O vocabulário com que se especifica um sistema por casos de uso: a definição única de ator, história, caso de uso, cenário, superfície, das estações que uma história percorre e do ciclo em que a especificação é alterada.

Este pacote define **os termos**, com nome, descrição e o que não confundir com cada um. O [core](../core/README.md) dá o formato (`definirVocabulario`) e não conhece nenhum deles. As **instâncias** — os atores, as histórias e as partes de um sistema concreto — ficam com quem usa, em outro repositório.

## Instalar

```bash
pnpm add @prisma-intent/use-cases
```

Ou pelo alias, `prisma-intent/use-cases`.

## O que vem

| Export | O que é |
| --- | --- |
| `pecasDaEspecificacao` | Sistema, ator, história, caso de uso, cenário, agente, fluxo, personagem, elenco, superfície, estação e etapa |
| `estacoes`, `ordemDasEstacoes` | A linha de produção de uma história: `especificado`, `contrato`, `memoria`, `backend`, `uso`, `manual`, `anunciado` |
| `etapasDaSuperficie`, `ordemDasEtapas` | O ramo de uma superfície: `existe`, `provada`, `ponta-a-ponta` |
| `cicloDeAlteracao`, `decisoes` | Versão, proposta de alteração, parte, responsável e decisão; `de_acordo`, `rejeitar`, `ajustar` |
| `termos` | Todos os termos acima num vocabulário só |
| `naoConfundirCom` | Para cada termo, os que se confundem com ele e a diferença |
| `rotulos`, `idiomas` | O rótulo de cada termo em `pt-BR` e `en-US` |
| `IdDoTermo`, `IdDaPeca`, `IdDaEstacao`, `IdDaEtapa`, `IdDoCicloDeAlteracao`, `IdDaDecisao`, `Idioma` | Os ids como tipos literais |

## Exemplo

O empréstimo de livros de uma biblioteca de bairro, com a história já provada contra o backend:

```ts
import {
	type IdDaEstacao,
	naoConfundirCom,
	ordemDasEstacoes,
	rotulos,
	termos,
} from "@prisma-intent/use-cases";

const historia = {
	ator: "leitor",
	titulo: "O leitor leva um livro emprestado",
	estacao: "backend" satisfies IdDaEstacao,
};

const percorridas = ordemDasEstacoes.slice(
	0,
	ordemDasEstacoes.indexOf(historia.estacao) + 1,
);
// ["especificado", "contrato", "memoria", "backend"]

rotulos["en-US"].historia; // "Story"
termos.ator.descricao; // "O papel de quem age no sistema. …"
naoConfundirCom.ator; // [{ termo: "agente", diferenca: "…" }, { termo: "personagem", … }]
```

## Onde cada coisa vai

A frase é verdadeira para qualquer sistema especificado por casos de uso, ou só para um? "Uma história diz quem age, o que muda e o que fica impossível" é deste pacote. "O leitor leva um livro emprestado" é instância. `test/dependencias.test.ts` confere que a única dependência é o core.

## Comandos

```bash
pnpm --filter @prisma-intent/use-cases typecheck
pnpm --filter @prisma-intent/use-cases test
```

Licença [MIT](LICENSE).
