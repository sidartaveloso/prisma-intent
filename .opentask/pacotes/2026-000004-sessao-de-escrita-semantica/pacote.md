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
atualizado_em: 2026-12-13
---

# Sessão de escrita semântica: escrever texto com tags, sobre o registro de tipos

## Contexto

O `@prisma-intent/tags` lê e escreve a marcação (`:tipo[rótulo]{#id atributo=valor}`) e confere cada tag contra o registro de tipos do core. Ele resolve o texto pronto. Falta o caminho até ele: a pessoa escrevendo, marcando trechos, declarando a coisa citada uma vez e citando-a de novo, recebendo sugestões do que o sistema reconhece no texto e respondendo às dúvidas que ele levanta.

Dois consumidores já fazem isso, cada um com o seu código: um produto de redação de contratos (partes, cláusulas, prazos e valores) e um sistema de publicação de editais de leilão (leilão, leiloeiro, processo, partes e lotes). O que um e outro repetem não depende do domínio:

- o texto e as tags por faixa (início e fim), sem sobreposição;
- o objeto declarado uma vez, com um tipo só, e a ficha dele montada dos trechos que o citam;
- a sugestão de tag, aceita ou recusada, e a recusa lembrada para não voltar;
- a dúvida que o sistema registra sobre um dado e a resposta de quem escreve;
- desfazer e refazer;
- a ida e a volta para a marcação, sem perda.

## Problema

Cada consumidor reescreve a sessão de escrita. As regras (faixa válida, tag sobreposta, objeto com dois tipos, sugestão já recusada) divergem entre eles, e um terceiro consumidor começaria do zero.

## Objetivo

Um pacote do PRISMA Intent com a sessão de escrita sem interface, parametrizada pelo registro de tipos, com a sua própria suíte de contrato, para que cada consumidor escreva só o que é do seu domínio: o catálogo de tipos, os reconhecedores e as regras de prontidão.

## Escopo

- Estado da sessão: texto, tags por faixa, objetos declarados, sugestões, recusas e dúvidas.
- Operações puras sobre o estado, cada uma com o resultado discriminado (feito ou recusado, com a falha): escrever, marcar, desmarcar, declarar objeto, aceitar e recusar sugestão, registrar e responder dúvida, desfazer e refazer.
- A ficha de cada objeto, a partir das tags que o citam.
- Reconhecedores como parâmetro: a sessão recebe funções que acham dados no texto e os transforma em sugestões; ela não traz nenhum.
- Ida e volta com o `@prisma-intent/tags`.
- Suíte de contrato exportada, para quem implementar a sessão de outro jeito provar que se comporta igual.

## Fora do escopo

- Interface (componentes de tela): mora numa biblioteca de componentes, que depende deste pacote.
- Edição por várias pessoas ao mesmo tempo: o pacote não depende de biblioteca de fusão; quem precisar liga as duas por um adaptador.
- Reconhecimento de dado de um país (documento, valor, data, número de processo): mora numa biblioteca de objetos de valor; aqui entra só a forma do reconhecedor.
- Qualquer domínio: contrato, edital, lote ou parte não entram aqui.

## Dependências

Só `@prisma-intent/core` e `@prisma-intent/tags`. Nenhum pacote que dependa deste pode ser dependência dele.

## Pontos a decidir

1. O nome do pacote: `@prisma-intent/escrita` (proposta) ou outro.
2. Se o desfazer guarda o estado inteiro ou as operações.
