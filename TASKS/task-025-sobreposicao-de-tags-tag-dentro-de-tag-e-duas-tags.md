# 🧩 Task 025 — Sobreposição de tags: tag dentro de tag e duas tags no mesmo trecho

- Status: pending
- Type: feat
- Assignee: sidartaveloso

## Description
Evolução do pacote 2026-000004. Hoje uma tag não pode encostar em outra: o `@prisma-intent/tags` recusa a tag dentro do rótulo de outra (`tag_no_rotulo`, decisão 4 do pacote 2026-000003: "o rótulo é texto") e a sessão do `@prisma-intent/writing` guarda "tags por faixa sem sobreposição" (escopo do pacote 2026-000004) e recusa com `tag_sobreposta`. As duas regras foram escolhidas por serem simples de provar, não porque o texto de quem escreve seja assim. Pedido de Sidarta Veloso em 2026-12-14, depois de o editor que usa a sessão mostrar a recusa num caso legítimo.

O texto real sobrepõe de três jeitos, e cada um pede uma resposta diferente:

1. **Uma dentro da outra.** Um dado composto traz dados menores dentro dele, e os dois precisam ser lidos sem interpretar texto.
   - O endereço que contém o código postal e a cidade.
   - A qualificação de uma pessoa ("Lia Montenegro, brasileira, casada, advogada"): o trecho inteiro cita a pessoa, e cada item é um dado dela.
   - O prazo que contém a data de onde ele conta ("em 30 dias a contar de 12 de março").
   - A descrição de um bem que contém a matrícula, a medida e o valor de avaliação.
   - A obrigação ou a decisão, marcada como trecho, com quem a cumpre e até quando dentro dela. A parte (`:::`) resolve isso só quando o trecho é uma divisão do documento com intenção própria; uma frase no meio do parágrafo não é parte.
2. **Duas no mesmo trecho.** O mesmo texto é duas coisas.
   - O nome que cita a pessoa e também o papel dela no documento (a mesma pessoa é a autora e a representante).
   - A data que é um dia e também o marco de um prazo.
   - O lugar a preencher de um modelo, que é um campo e também o dado que vai nele (o campo "data da assinatura" é uma data).
3. **Cruzadas.** Uma começa antes e termina no meio da outra.
   - Dois reconhecedores acham trechos que se cruzam ("12 de março às 14h" como data e "às 14h, na sede" como local e hora).
   - Quem escreve seleciona um trecho que pega metade de uma tag.
   - A marca de quem revisa (uma alteração, um comentário) atravessa a borda de um dado.

Proposta a decidir: aceitar o 1 e o 2 nas tags marcadas; o 3 segue recusado para a tag marcada, porque a marcação em linha não o escreve sem partir uma das tags em duas, e a sugestão passa a poder se sobrepor a uma tag e a outra sugestão, de qualquer jeito, já que ela não vai para o texto marcado. Hoje o reconhecedor que acha um dado maior em volta de um já marcado, ou dois candidatos para o mesmo trecho, tem a sugestão recusada, e quem o escreve acaba descartando achado antes de sugerir ("o que começa antes fica; no empate, o mais longo"): a escolha deixa de ser da pessoa.

Pacote: `.opentask/pacotes/2026-000004-escrita-por-intencao/pacote.md`.

## Acceptance criteria
- [ ] (C) Sidarta Veloso decide o alcance: tag dentro de tag, duas tags no mesmo trecho, e o que acontece com as cruzadas (recusadas na tag marcada e aceitas na sugestão, como proposto, ou outro arranjo)
- [ ] (C) Sidarta Veloso decide quem diz que tipo pode ficar dentro de qual: o registro de tipos (um campo novo no tipo, com o padrão "nenhum", para que o dado atômico siga sem nada dentro e os registros atuais não mudem de sentido), ou qualquer tipo em qualquer tipo
- [ ] (A) `lerMarcacao` lê a tag dentro do rótulo de outra, com o intervalo de cada uma, e `escreverMarcacao` a escreve; as duas seguem inversas, com tags aninhadas e com tags aninhadas dentro de partes
- [ ] (A) Duas tags no mesmo trecho têm uma só forma canônica (a ordem de quem fica por fora é fixa e documentada): ler o que se escreveu devolve o mesmo conteúdo, e escrever o que se leu devolve o mesmo texto
- [ ] (A) O texto sem tag dentro de tag é lido e escrito como antes: os testes atuais passam sem mudança, e a medição de tempo por tamanho é refeita com tags aninhadas
- [ ] (A) O tipo que não aceita tag dentro recusa com falha tipada, na leitura e na sessão, dizendo o tipo de fora e o de dentro
- [ ] (A) `marcar` aceita a faixa dentro de uma tag, a faixa que envolve tags inteiras e a faixa igual à de outra tag de tipo diferente; recusa a faixa que cruza uma tag, a mesma faixa com o mesmo tipo e o que o registro não deixa, cada recusa com caso no contrato
- [ ] (A) `desmarcar` diz qual tag sai quando há mais de uma na faixa, e tirar a de fora deixa as de dentro
- [ ] (A) O texto muda e as faixas acompanham, com tags aninhadas: o que se escreve dentro da tag interna alonga as duas; a troca que pega a interna pela metade desfaz só ela; a que pega a externa pela metade desfaz a externa e deixa as internas que ficaram inteiras. `test/operacoes.test.ts` sorteia operações com tags aninhadas e reabre a marcação depois de cada uma
- [ ] (A) A conferência conta a tag de dentro como conta a de fora: o prometido que só aparece dentro de outra tag está cumprido, e o vedado que aparece dentro de uma tag permitida excede
- [ ] (A) Cada tag é uma citação: a de dentro e a de fora entram em `objetos()` com a ficha de cada uma, e o mesmo id com dois tipos que exigem objeto segue recusado
- [ ] (A) `sugerir` aceita a sugestão sobre tag marcada e sobre outra sugestão, conforme o alcance decidido; `aceitar` responde pelas mesmas regras de `marcar`, e a recusa de uma sugestão não apaga a outra do mesmo trecho
- [ ] (A) `sugerirCom` deixa de exigir achados sem sobreposição e devolve só o que a sessão de fato recusou
- [ ] (A) `casosDoContrato` cobre cada regra nova, e a `fabricaDeSessao` do pacote passa por eles
- [ ] (A) Exemplos e testes com dados fictícios, sem domínio de consumidor
- [ ] (A) README do `tags` e do `writing` dizem o que se sobrepõe, o que não, e por quê; changeset com a nota de mudança de comportamento (`tag_no_rotulo` e `tag_sobreposta` passam a valer para menos casos)
- [ ] (A) `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` e `pnpm verificar:carga` saem com código 0
- [ ] (C) Sidarta Veloso aprova os nomes novos exportados

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [ ] Decisões de alcance e de registro, com os casos acima escritos como exemplos fictícios
- [ ] Tipos primeiro: o trecho com tag dentro (`Trecho` e `TagNoTexto` do core, hoje com o rótulo só texto) e as falhas novas
- [ ] `@prisma-intent/tags`: leitura, escrita, forma canônica e medição
- [ ] `@prisma-intent/writing`: estado, operações, conferência, objetos, sugestões e contrato
- [ ] Documentação e changeset

## Notes
O que muda de forma, e por isso pede cuidado com quem já consome:

- `Trecho` do core é `string | TagNoTexto`, com `rotulo: string`. Com tag dentro de tag, o rótulo deixa de ser só texto. Mudar o tipo quebra quem lê `rotulo`; a alternativa é manter `rotulo` como o texto corrido da tag e acrescentar o conteúdo ao lado.
- `EstadoDaSessao.tags` está documentado como "na ordem do texto, sem sobreposição". A lista plana com faixas continua servindo (a de fora antes da de dentro), mas quem a percorre contando com faixas disjuntas precisa saber.
- `desmarcar(faixa)` identifica a tag só pela faixa; com duas no mesmo trecho, não basta.
- As versões são 0.x: a mudança sai como versão menor, com a nota no changeset.

Alternativas a considerar antes de mexer na marcação, e por que talvez não bastem:

- **O dado composto como atributos da tag de fora** (o endereço com `cep` e `cidade` nos atributos). Não mexe em nada, mas o dado de dentro deixa de ter faixa: não dá para sublinhá-lo, sugeri-lo nem conferi-lo como tag.
- **A parte no lugar da tag de fora.** Serve à divisão do documento; não serve ao trecho no meio da linha, e toda parte carrega intenção.
- **Camadas separadas** (uma lista de tags por camada, cada uma sem sobreposição). Resolve o campo a preencher e a marca de revisão, que são de outra natureza, e deixa de fora o dado dentro do dado. Pode ser o caminho das cruzadas, numa task própria.

Quem consome hoje: uma biblioteca de componentes já desenha faixas sobrepostas e mostra a mais interna sob o cursor; a camada dela que traduz a sessão trata a escolha de uma tag sobre outra como troca (`desmarcar` e `marcar`), e passaria a perguntar se é troca ou acréscimo.
