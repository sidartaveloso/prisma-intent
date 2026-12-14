# @prisma-intent/core

## 0.3.0

### Minor Changes

- a93336d: A parte de um documento, a intenção dela e o resultado da conferência (task-020).
  
  - `IntencaoDaParte`: união pela natureza. `IntencaoPersuasiva` tem sentimento e ação; `IntencaoFuncional` tem propósito, ação e critério de sucesso.
  - `InformacaoDoRegistro<TTipos>`: aponta para um tipo do registro ou para um atributo que esse tipo declara. Apontar para o que o registro não tem não compila. `InformacaoPrometida` é o dado que a parte promete carregar; `InformacaoVedada`, o que ela não pode revelar.
  - `ParteDeDocumento<TTipos>`: a motivação, a intenção, a informação prometida, a informação vedada e a pré-condição (`PrecondicaoDaParte`: dispensada, ou exigida com o fato externo).
  - `ResultadoDaConferencia<TDescumprimento>`: cumprida; não cumprida, com os descumprimentos (`Descumprimento`: o prometido que falta ou o vedado que excede); a confirmar, com o porquê.
  
  Só tipos: o core segue sem dependências.

## 0.2.0

### Minor Changes

- d5e9eb9: Marcação semântica no texto pelas diretivas genéricas do CommonMark (task-016).
  
  - `@prisma-intent/core`: `Tag` com atributos, `TagNoTexto`, `Trecho`, `TipoDeElemento` com os atributos declarados (valores livres ou enumerados; opcional, obrigatório ou obrigatório quando outro atributo está presente), `RegistroDeTipos` e `registrarTipos`. O core segue sem dependências.
  - `@prisma-intent/tags` (novo): `lerMarcacao(texto, catalogo)` lê `:tipo[rótulo]{#id atributo="valor"}` para trechos, com o intervalo de cada um e falhas tipadas; `escreverMarcacao(trechos)` escreve a forma canônica, inversa da leitura.
