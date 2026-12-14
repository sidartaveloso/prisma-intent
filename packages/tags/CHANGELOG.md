# @prisma-intent/tags

## 0.3.0

### Minor Changes

- 4822d34: Partes do documento: a diretiva de bloco do CommonMark, que envolve texto e aceita outra dentro (task-021).
  
  - `lerMarcacao(texto, catalogo, partes)`: com o registro de partes (um `RegistroDeTipos` próprio, no terceiro argumento), lê `:::tipo{#id atributo="valor"}` até `:::`, com mais dois-pontos na parte de fora. O resultado ganha `conteudo` (os trechos e as partes, cada parte com o que envolve) e `partes` (cada `ParteLida` com o intervalo, o interior, os pedaços que envolve e as partes de dentro). Sem o registro de partes, a leitura é a de antes, e `:::tipo` segue como texto.
  - `escreverMarcacao(conteudo)`: recebe os trechos ou o conteúdo com partes e escreve a forma canônica. Ler e escrever seguem inversas, com partes aninhadas.
  - Tipos novos: `Conteudo`, `ParteNoTexto` e `ParteLida`. `ResultadoDaLeitura` recebe o tipo da parte como segundo parâmetro.
  - A parte é conferida contra o registro como a tag (tipo, id, atributos, valores e presença). Falhas novas em `FalhaDeMarcacao`: `parte_sem_fechamento`, `rotulo_na_parte` e `abertura_malformada`. Quem trata as falhas por `switch` exaustivo precisa dos três casos.
  - As cercas e o branco encostado nelas são marcação, e não texto.
  
  A diretiva de texto (`:tipo[rótulo]{…}`) segue como estava.

### Patch Changes

- Updated dependencies [a93336d]
  - @prisma-intent/core@0.3.0

## 0.2.0

### Minor Changes

- d5e9eb9: Marcação semântica no texto pelas diretivas genéricas do CommonMark (task-016).
  
  - `@prisma-intent/core`: `Tag` com atributos, `TagNoTexto`, `Trecho`, `TipoDeElemento` com os atributos declarados (valores livres ou enumerados; opcional, obrigatório ou obrigatório quando outro atributo está presente), `RegistroDeTipos` e `registrarTipos`. O core segue sem dependências.
  - `@prisma-intent/tags` (novo): `lerMarcacao(texto, catalogo)` lê `:tipo[rótulo]{#id atributo="valor"}` para trechos, com o intervalo de cada um e falhas tipadas; `escreverMarcacao(trechos)` escreve a forma canônica, inversa da leitura.

### Patch Changes

- Updated dependencies [d5e9eb9]
  - @prisma-intent/core@0.2.0
