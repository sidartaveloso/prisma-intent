---
"@prisma-intent/core": minor
---

A parte de um documento, a intenção dela e o resultado da conferência (task-020).

- `IntencaoDaParte`: união pela natureza. `IntencaoPersuasiva` tem sentimento e ação; `IntencaoFuncional` tem propósito, ação e critério de sucesso.
- `InformacaoPrometida<TTipos>`: o dado que a parte promete carregar, apontando para um tipo do registro ou para um atributo que esse tipo declara. Apontar para o que o registro não tem não compila.
- `ParteDeDocumento<TTipos>`: a motivação, a intenção, a informação prometida e a pré-condição (`PrecondicaoDaParte`: dispensada, ou exigida com o fato externo).
- `ResultadoDaConferencia<TFalta>`: cumprida; não cumprida, com o que falta; a confirmar, com o porquê.

Só tipos: o core segue sem dependências.
