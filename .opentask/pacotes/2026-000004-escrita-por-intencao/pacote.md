---
id: "2026-000004"
tipo: pacote
status: rascunho
modo: agencia
visibilidade: interna
metodologia_versao: "0.1"
estrutura_versao: "2"
regra_devbits_versao: "0.1"
fonte_oficial: true
criado_em: 2026-12-13
atualizado_em: 2026-12-14
---

# Escrita por intenção: o documento declara o que cada parte promete e o que cada trecho é

## Intenção

- **Natureza:** funcional.
- **Propósito:** quem escreve declara, enquanto escreve, o que cada trecho é e o que cada parte do documento promete a quem vai ler.
- **Ação:** marcar, responder sugestões e dúvidas, e completar o que a parte promete.
- **Critério de sucesso:** o leitor, pessoa ou máquina, obtém cada dado prometido sem interpretar texto, e o documento não fica pronto com promessa por cumprir.

Em uma frase: um documento só está pronto quando cumpre, de forma conferível, o que cada parte dele promete.

## Contexto

Um texto carrega dois sentidos, e hoje o PRISMA Intent só guarda um deles no texto.

| | Responde | Onde está |
| --- | --- | --- |
| **Significado** | o que é este trecho: uma pessoa, uma data, um valor | a tag do core e o `@prisma-intent/tags` |
| **Intenção** | para que esta parte existe e como se sabe que cumpriu | fora daqui, no mapa de blocos de um site que consome o core |

Esse site declara, para cada bloco de página, a motivação, a intenção (persuasiva, com o sentimento e a ação esperada; ou funcional, com o propósito, a ação e um critério de sucesso observável), a informação que o bloco precisa carregar e o fato externo sem o qual ele não pode existir. Um bloco que não se posiciona não compila, e um modo de leitura mostra a intenção de cada bloco por cima da página.

Dois outros consumidores escrevem documentos com tags no texto, cada um com o seu código: um produto de redação de contratos e um sistema de publicação de editais de leilão. Neles, o que se chama de "documento pronto" é, parte por parte, a promessa da parte cumprida: a seção do leilão existe para o interessado saber quando e onde comparecer, e cumpre quando a data, a hora e o local estão no texto e conferidos.

As três experiências dizem a mesma coisa: o sentido é declarado por quem cria, no momento de criar, e conferido por quem lê, em vez de deduzido depois.

## Problema

- A intenção da parte não tem forma no core; cada consumidor a reescreve ou a deixa implícita.
- A marcação só alcança o trecho: não há como dizer, no texto, onde uma parte começa, onde termina e o que ela promete.
- A prontidão de um documento vira regra escrita à mão em cada sistema, embora seja sempre a mesma conferência.
- Quem gera texto com um modelo de linguagem não tem de onde tirar, de forma tipada, a intenção do ponto em que o cursor está.

## Objetivo

Que o documento declare as suas partes, com a intenção de cada uma, e que a conferência diga, parte por parte, se a intenção foi cumprida, não foi ou está por confirmar.

## Escopo

### No core

- A **intenção da parte**: persuasiva (sentimento e ação) ou funcional (propósito, ação e critério de sucesso), com a motivação, a informação que a parte promete carregar (tipos e atributos do registro) e a pré-condição.
- A **informação vedada**: o que a parte não pode revelar, apontando para os mesmos tipos e atributos do registro. A vedação é da parte: o dado pode aparecer noutro ponto do documento.
- O **resultado da conferência**: cumprida, não cumprida (com o prometido que falta e o vedado que apareceu) ou a confirmar. O desconhecido é um valor, como em `Certeza`.

### No `@prisma-intent/tags`

- Ler e escrever a **diretiva de bloco** do CommonMark (`:::tipo{…}` até `:::`), que envolve texto e aceita outra dentro. A diretiva de texto (`:tipo[rótulo]{…}`) segue como está.

### No pacote novo, `@prisma-intent/writing`

- **Modelo do documento:** as partes, declaradas de dois modos que se combinam:
  - **no modelo**, por quem constrói a escrita, antes de a pessoa escrever (o documento tem um contrato a cumprir);
  - **no texto**, por quem escreve, abrindo a parte, declarando a intenção e fechando.
- **Partes dentro de partes.** A intenção da parte interna **soma** à da externa: o contexto leva a pilha inteira, e a conferência de cada parte olha só a promessa dela. A vedação desce: o que a parte externa não pode revelar, as internas também não podem.
- **Sessão de escrita:** texto, tags por faixa sem sobreposição, objetos declarados com ficha, sugestões aceitas ou recusadas (a recusa não volta), dúvidas registradas e respondidas, desfazer e refazer. Cada operação devolve o resultado discriminado, feito ou recusado com a falha.
- **Conferência:**
  - intenção **funcional**: o pacote confere sozinho, contra as tags do texto, e o resultado pode impedir a prontidão;
  - informação **vedada**: o pacote confere sozinho, do mesmo modo, em parte de qualquer natureza;
  - intenção **persuasiva**: fica a confirmar até um avaliador, pessoa ou modelo de linguagem, dar o parecer, registrado com a procedência (pacote 2026-000002). O parecer aconselha; só impede a prontidão se o modelo do documento disser.
- **Contexto no cursor:** um objeto tipado com a pilha de partes abertas (da mais ampla à mais interna, cada uma com a intenção), os objetos já declarados e o que a parte atual prometeu e ainda não cumpriu. É o que um gerador de texto recebe.
- **Portas:** reconhecedor (acha dados no texto), avaliador (dá o parecer de uma intenção) e gerador (propõe texto a partir do contexto) entram como parâmetro. O pacote não traz nenhum e não chama modelo de linguagem.
- **Suíte de contrato exportada**, para quem implementar de outro jeito provar que se comporta igual.

## Fora do escopo

- Interface. Os componentes de tela, inclusive o modo de leitura que mostra a intenção por cima do texto, moram numa biblioteca de componentes que depende do pacote novo. O PRISMA Intent segue sem dependência de biblioteca de interface.
- Edição por várias pessoas ao mesmo tempo: quem precisar liga as duas coisas por um adaptador.
- Reconhecimento de dado de um país (documento, valor, data, número de processo): mora numa biblioteca de objetos de valor; aqui entra só a forma do reconhecedor.
- Prompt. O pacote entrega objeto; o prompt é de quem consome.
- Revelar conforme o leitor (a mesma parte mostrar coisas diferentes a cada consumidor) e revelar conforme o momento, além do que a pré-condição já diz.
- Qualquer domínio: contrato, edital, livro ou lote não entram aqui, a não ser como exemplo fictício.

## Dependências

O pacote novo depende só de `@prisma-intent/core` e `@prisma-intent/tags`. Nenhum pacote que dependa dele pode ser dependência dele.

## Ordem

1. Intenção da parte e resultado da conferência no core.
2. Diretiva de bloco no `@prisma-intent/tags`.
3. O pacote `@prisma-intent/writing`.

## Evoluções

- **Sobreposição de tags** (task-025, pedida em 2026-12-14): rever "tags por faixa sem sobreposição" para aceitar tag dentro de tag e duas tags no mesmo trecho, com o alcance a decidir na task.

## Decisões de 2026-12-13 (Sidarta Veloso)

1. O pacote mora no PRISMA Intent.
2. A intenção da parte interna soma à da externa.
3. O PRISMA Intent não tem componentes de interface; eles ficam numa biblioteca de componentes que depende do pacote.
4. A parte declara também o que não pode revelar, e a conferência diz o vedado que apareceu ao lado do prometido que falta.

## Pontos a decidir

1. O nome do pacote: `@prisma-intent/writing` (proposta), seguindo os nomes em inglês dos outros pacotes.
2. Os nomes dos dois modos: "intenção declarada no modelo" e "intenção declarada no texto" (proposta).
3. Se o desfazer guarda o estado inteiro (proposta, por ser mais simples de provar) ou as operações.
