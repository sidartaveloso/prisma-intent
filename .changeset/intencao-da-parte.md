---
"@prisma-intent/core": minor
---

A parte de um documento, a intenção dela e o resultado da conferência (task-020).

- `IntencaoDaParte`: união pela natureza. `IntencaoPersuasiva` tem sentimento e ação; `IntencaoFuncional` tem propósito, ação e critério de sucesso.
- `InformacaoDoRegistro<TTipos>`: aponta para um tipo do registro ou para um atributo que esse tipo declara. Apontar para o que o registro não tem não compila. `InformacaoPrometida` é o dado que a parte promete carregar; `InformacaoVedada`, o que ela não pode revelar.
- `ParteDeDocumento<TTipos>`: a motivação, a intenção, a informação prometida, a informação vedada e a pré-condição (`PrecondicaoDaParte`: dispensada, ou exigida com o fato externo).
- `ResultadoDaConferencia<TDescumprimento>`: cumprida; não cumprida, com os descumprimentos (`Descumprimento`: o prometido que falta ou o vedado que excede); a confirmar, com o porquê.

Só tipos: o core segue sem dependências.
