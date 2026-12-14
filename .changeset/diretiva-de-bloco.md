---
"@prisma-intent/tags": minor
---

Partes do documento: a diretiva de bloco do CommonMark, que envolve texto e aceita outra dentro (task-021).

- `lerMarcacao(texto, catalogo, partes)`: com o registro de partes (um `RegistroDeTipos` próprio, no terceiro argumento), lê `:::tipo{#id atributo="valor"}` até `:::`, com mais dois-pontos na parte de fora. O resultado ganha `conteudo` (os trechos e as partes, cada parte com o que envolve) e `partes` (cada `ParteLida` com o intervalo, o interior, os pedaços que envolve e as partes de dentro). Sem o registro de partes, a leitura é a de antes, e `:::tipo` segue como texto.
- `escreverMarcacao(conteudo)`: recebe os trechos ou o conteúdo com partes e escreve a forma canônica. Ler e escrever seguem inversas, com partes aninhadas.
- Tipos novos: `Conteudo`, `ParteNoTexto` e `ParteLida`. `ResultadoDaLeitura` recebe o tipo da parte como segundo parâmetro.
- A parte é conferida contra o registro como a tag (tipo, id, atributos, valores e presença). Falhas novas em `FalhaDeMarcacao`: `parte_sem_fechamento`, `rotulo_na_parte` e `abertura_malformada`. Quem trata as falhas por `switch` exaustivo precisa dos três casos.
- As cercas e o branco encostado nelas são marcação, e não texto.

A diretiva de texto (`:tipo[rótulo]{…}`) segue como estava.
