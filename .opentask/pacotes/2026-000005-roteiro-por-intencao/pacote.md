---
id: "2026-000005"
tipo: pacote
status: rascunho
modo: agencia
visibilidade: interna
metodologia_versao: "0.1"
estrutura_versao: "2"
regra_devbits_versao: "0.1"
fonte_oficial: true
criado_em: 2026-12-14
atualizado_em: 2026-12-14
---

# Roteiro por intenção: a jornada declara o que cada cena promete e a conferência diz o que não cumpriu

## Intenção

- **Natureza:** funcional.
- **Propósito:** quem escreve um roteiro executável declara, cena por cena, para que a cena existe e como se sabe que cumpriu.
- **Ação:** declarar a intenção de cada cena, ligar a cena às conferências que ela faz e ler o resultado.
- **Critério de sucesso:** a jornada com cena sem intenção, com cena funcional sem conferência ou com garantia afirmada e não tentada não passa.

Em uma frase: uma jornada só prova o que cada cena dela declarou e conferiu.

## Contexto

Um roteiro executável é uma jornada: personagens percorrem os casos de uso de um sistema, cena por cena, e a gravação serve de prova de que o sistema funciona e de demonstração para quem o encomendou.

Um consumidor do core tem doze jornadas assim, com 75 cenas. Nenhuma declarava a intenção: ela existia só na cabeça de quem escreveu. Uma análise feita à mão, cena por cena, com os três resultados do core (cumprida, não cumprida, a confirmar), achou 19 cenas que não cumpriam o que prometiam. A maior parte era mecânica:

- a narração afirmava uma garantia ("uma vez só", "não diz se a conta existe") que o código da cena não tentava quebrar;
- o resultado mostrava um número lido da tela sem comparar com nada;
- a cena apontava para uma história de usuário que não era a que ela mostrava, ou a jornada declarava uma história sem cena;
- a mensagem e o terminal mostravam texto escrito pelo roteiro como se viesse do sistema.

O core já tem a forma: `IntencaoDaParte` e `ParteDeDocumento` (pacote 2026-000004). A jornada é um documento, e a cena é uma parte dele. Falta a especialização que diga o que é uma cena e o que a conferência olha nela.

## Problema

- A intenção da cena não tem forma: quem escreve o roteiro não a declara, e quem revisa precisa inferir.
- A conferência mecânica de uma jornada é sempre a mesma e hoje se faz à mão.
- A parte que depende de parecer (a intenção persuasiva, a coerência do personagem, a ordem das cenas) não tem onde ficar registrada, nem perde a validade quando a cena muda.

## Objetivo

Que a jornada declare a abertura, o desfecho e a intenção de cada cena, e que a conferência diga, cena por cena, se a intenção foi cumprida, não foi ou está por confirmar, de modo que sirva de bloqueio em qualquer sistema que grave jornadas.

## Escopo

### No pacote novo, `@prisma-intent/journey`

- **A jornada:** a abertura (quem é a pessoa e o que ela quer), as cenas em ordem e o desfecho (o que mudou para ela).
- **A cena:** uma `ParteDeDocumento`, com a motivação e a intenção, mais o que é próprio de roteiro:
  - **quem age e quem causa**, separados: a cena em que um personagem engana outro tem os dois;
  - **a história** a que a cena responde, por um identificador que o consumidor registra, e o que a cena mostra dela: o que muda, ou o que fica impossível;
  - **as conferências** que a cena faz, cada uma com o nome, o valor esperado e o valor lido;
  - **as garantias** que a cena afirma, cada uma apontando para a tentativa recusada que a sustenta;
  - **a origem** de cada texto que quem assiste vê: lido do sistema ou escrito pelo roteiro, e, no comando, executado ou ilustrativo.
- **Conferência mecânica**, que o pacote faz sozinho e pode impedir a prontidão:
  - cena sem intenção não compila;
  - cena funcional sem conferência ligada ao critério de sucesso;
  - garantia afirmada sem tentativa recusada;
  - história declarada na jornada sem cena, e cena com história que o registro não tem;
  - personagem cujo papel não cabe na história, sem exceção declarada;
  - texto sem origem.
- **Parecer**, para o que o programa não julga: a intenção persuasiva, a coerência do personagem, a ordem das cenas e o desfecho. Fica a confirmar até um avaliador, pessoa ou modelo de linguagem, dar o parecer, registrado por cena com a procedência (pacote 2026-000002). A cena alterada perde o parecer.
- **Cobertura:** para cada história, o que fica impossível tem cena ou uma dispensa escrita, e o pacote lista o que falta.
- **Suíte de contrato exportada**, com um mundo fictício, para o consumidor provar que as jornadas dele passam.

## Fora do escopo

- Gravar a jornada: navegador, captura de tela, voz e vídeo são do consumidor.
- O elenco: o pacote recebe os personagens e os papéis que o consumidor declara (o core já tem os personagens tipados).
- O vocabulário do consumidor: termo vedado e identificador cru no texto são regra dele, ou de um dicionário de termos; aqui entra só a porta para essa conferência.
- Interface para ler o parecer.
- Qualquer domínio, a não ser como exemplo fictício.

## Dependências

O pacote novo depende de `@prisma-intent/core`. Se usar a conferência do `@prisma-intent/writing`, depende dele também; essa é a primeira decisão do desenho, porque hoje nenhuma especialização depende de outra.

## Ordem

1. Desenho dos tipos, com as 75 cenas do consumidor como caso de prova, traduzidas para um mundo fictício.
2. O pacote `@prisma-intent/journey`, com a conferência mecânica e a suíte de contrato.
3. O parecer, com a procedência e a perda de validade.

## Decisões de 2026-12-14 (Sidarta Veloso)

1. Cada cena declara a intenção no padrão do core, com o máximo de tipo possível.
2. A análise de roteiro vira bloqueio, para uso em todos os sistemas.

## Pontos a decidir

1. O nome do pacote: `@prisma-intent/journey` (proposta), seguindo os nomes em inglês dos outros pacotes.
2. Se o pacote depende do `@prisma-intent/writing` ou repete a conferência sobre o core.
3. Se o parecer impede a prontidão por padrão ou só quando a jornada disser, como no `@prisma-intent/writing`.
4. Se a cobertura do que fica impossível é erro ou aviso.
