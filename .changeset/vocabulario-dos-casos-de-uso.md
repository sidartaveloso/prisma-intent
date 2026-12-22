---
"@prisma-intent/use-cases": minor
---

Pacote novo: `@prisma-intent/use-cases`, a definição única do vocabulário com que se especifica um
sistema por casos de uso.

- As peças da especificação (`pecasDaEspecificacao`): sistema, ator, história, caso de uso, cenário,
  agente, fluxo, personagem, elenco, superfície, estação e etapa.
- As estações da linha de produção de uma história (`estacoes`, `ordemDasEstacoes`) e as etapas do
  ramo de uma superfície (`etapasDaSuperficie`, `ordemDasEtapas`), com os ids como tipos literais.
- O ciclo de alteração da especificação (`cicloDeAlteracao`, `decisoes`): versão, proposta de
  alteração, parte, responsável e decisão.
- `naoConfundirCom`, com a diferença entre os termos que se confundem, e `rotulos`, com o nome de cada
  termo em pt-BR e en-US.

Depende só do core e entra no alias como `prisma-intent/use-cases`.
