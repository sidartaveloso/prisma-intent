# @prisma-intent/writing

## 0.3.0

### Minor Changes

- e4b8d92: Pacote novo: a escrita por intenção (task-019).
  
  - `definirModelo`: o modelo do documento, com os registros de tipos das tags e das partes, as partes com a intenção declarada no modelo e o que o parecer faz com a prontidão.
  - `criarSessao` e `abrirSessao`: a sessão de escrita, um valor com o texto, as tags e as partes por faixa, as sugestões, as dúvidas e os pareceres. Cada operação (`escrever`, `marcar`, `desmarcar`, `envolver`, `sugerir`, `aceitar`, `recusar`, `duvidar`, `responder`, `registrarParecer`, `desfazer`, `refazer`) devolve a sessão seguinte ou a falha.
  - A intenção declarada no texto: `ATRIBUTOS_DA_INTENCAO`, `parteDosAtributos` e `atributosDaParte` ligam os atributos da parte à `ParteDeDocumento` do core.
  - `conferir` e `prontidao`: a intenção funcional e a informação vedada são conferidas contra as tags; a persuasiva fica a confirmar até o parecer de um avaliador, guardado com a procedência.
  - `contextoEm`: a pilha de partes abertas no cursor, os objetos declarados, o que a parte atual ainda não cumpriu e o que é vedado ali.
  - As portas `Reconhecedor`, `Avaliador` e `Gerador`, com `sugerirCom`, `avaliarCom` e `gerarCom`. O pacote não traz nenhuma e não chama modelo de linguagem.
  - `casosDoContrato`: a suíte de contrato, para outra implementação de `FabricaDeSessao` provar que se comporta igual.
  
  Depende só de `@prisma-intent/core` e `@prisma-intent/tags`, e fica fora do alias `prisma-intent`.

### Patch Changes

- Updated dependencies [4822d34]
- Updated dependencies [a93336d]
  - @prisma-intent/tags@0.3.0
  - @prisma-intent/core@0.3.0
