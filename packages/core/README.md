# @prisma-intent/core

**PRISMA Intent** — Narrativa Semântica Adaptativa orientada por intenção.

Este pacote é o núcleo: modela **como uma mensagem ganha intenção**. As
especializações modelam **o que aquela mensagem significa em cada domínio**.

## A regra que sustenta a arquitetura

O core nunca conhece conceitos de uma especialização. Ele não sabe o que é
currículo, vaga, recrutador, produto ou preço — e é isso que mantém a
generalização possível.

```text
Work ───────┐
Educate ────┤
Sales ──────┼──► Core
Funding ────┘
```

`Work` (posicionamento profissional), `Educate` (educação e aprendizagem, em
qualquer idade), `Sales` (proposta comercial) e `Funding` (financiar um produto
antes de produzi-lo) são as especializações reais. Foi `Educate` quem provou
que o core generaliza além de currículo — e o que ela pediu (um consumidor que
não decide, conteúdo que não argumenta, renderização em objeto físico) foi
resolvido na especialização, sem tocar aqui. Quando `Sales` e `Funding`
precisaram dos mesmos conceitos sem domínio (premissa, dado interno, observação
dos efeitos), eles subiram para cá.

Os tipos daqui são genéricos para que cada domínio forneça seu próprio
vocabulário sem devolver dependência para cá.

## Gramática

| Conceito | Pergunta que responde |
| --- | --- |
| `Consumidor` | Quem recebe e interpreta? (humano ou agente) |
| `IntencaoDoConsumidor` | O que ele está tentando descobrir? |
| `NossaIntencao` | O que queremos que ele conclua? |
| `Contexto` | Em que canal e situação isso é consumido? |
| `Argumento` | O que estamos afirmando — e com o que provamos? |
| `Evidencia` | O que sustenta a afirmação? |
| `Objecao` | O que pode impedir que ele acredite ou avance? |
| `CriterioDeDecisao` | Por quais dimensões ele decide? |
| `EstrategiaNarrativa` | O que a peça deve provocar? |
| `AtivoVisual` | Que imagem ajuda a provocar isso? |
| `Renderizacao` | Como isso vira uma saída concreta — em que profundidade, com que limites e em que idiomas? |
| `RegraDeIntegridade` | O que nenhuma saída pode afirmar? |
| `ObservacaoDosEfeitos` | Como se sabe que cada efeito comportamental desejado aconteceu? |
| `Premissa`, `DecisaoRegistrada` | Com que valor se trabalha antes de decidir, e quem decidiu? |
| `Interno`, `ConteudoRenderizavel` | O que nunca chega a uma saída, e como isso se confere? |
| `Tag`, `RegistroDeTipos` | O que é este trecho do texto? |
| `ParteDeDocumento`, `IntencaoDaParte` | Para que esta parte do documento existe, o que ela promete carregar e o que não pode revelar? |
| `ResultadoDaConferencia` | A parte cumpriu o que prometeu? |

## Modelagem

Tipagem semântica forte, no espírito de *make impossible states unrepresentable*:

- união discriminada em vez de saco de propriedades opcionais;
- vocabulário literal em vez de `string`;
- `Marca<T, S>` (branded) onde não há vocabulário literal melhor;
- `Redacao` marca os poucos pontos em que texto livre é legítimo;
- `Certeza<T>` torna o desconhecido representável — `a_confirmar` é um valor,
  não a ausência de um campo.

O `definirVocabulario` existe para que um termo não seja apenas um valor válido:
ele carrega nome e definição, e a ontologia fica legível por pessoas e agentes.

## A parte e a intenção dela

A tag diz o que um trecho é. A parte diz para que um pedaço do documento existe
e como se sabe que cumpriu. A intenção é **persuasiva** (o sentimento e a ação
que se espera de quem lê) ou **funcional** (o propósito, a ação e um critério de
sucesso observável); a persuasiva não aceita critério de sucesso e a funcional o
exige.

```ts
import {
	type Descumprimento,
	type ParteDeDocumento,
	type ResultadoDaConferencia,
	registrarTipos,
} from "@prisma-intent/core";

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
		// { alcance: "tipo", tipo: "editora" } não compila: o registro não tem o tipo
	],
	informacaoVedada: [{ alcance: "tipo", tipo: "desfecho" }],
	precondicao: "exigida",
	fatoExterno: "Alguém aceitou escrever o prefácio.",
};

const resultado: ResultadoDaConferencia<Descumprimento<typeof tipos>> = {
	estado: "nao_cumprida",
	descumprimentos: [
		{ descumprimento: "falta", informacao: { alcance: "tipo", tipo: "data" } },
		{ descumprimento: "excede", informacao: { alcance: "tipo", tipo: "desfecho" } },
	],
};
```

A informação prometida e a vedada apontam para o registro de tipos: um tipo
(qualquer tag dele) ou um atributo que o tipo declara. A prometida é o que a
parte tem de carregar; a vedada é o que ela não pode revelar. A vedação é da
parte: o dado pode aparecer noutro ponto do documento, diferente de `Interno`,
que nunca chega a saída nenhuma.

O resultado da conferência tem três valores: `cumprida`; `nao_cumprida`, com o
que falta (prometido e ausente) e o que excede (vedado e presente); e
`a_confirmar`, com o porquê. Como em `Certeza`, o que ainda não se sabe é um
valor.

O core traz só a forma. Declarar as partes de um documento e conferir a intenção
contra o texto é de quem depende dele.

Para **mexer** no core — o que é dele e o que é da especialização, como estender
sem quebrar, e o que `verificarRegras` não faz — veja [AGENTS.md](AGENTS.md).
