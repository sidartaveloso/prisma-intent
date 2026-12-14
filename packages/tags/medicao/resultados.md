# Medição da marcação

Gerado por `pnpm --filter @prisma-intent/tags medir --gravar` (`medicao/medir.ts`).
Cada amostra lê o texto com `lerMarcacao` e o escreve de volta com `escreverMarcacao`; o
texto tem uma tag a cada 70 caracteres, em média. A expressão regular é a referência: lê e
escreve só a forma simples, sem escape nem conferência contra o catálogo.

Para acompanhar a regressão, rode de novo na mesma máquina e compare a coluna da mediana.
Crescimento mais que linear com o tamanho, ou razão bem acima da registrada, pede investigação.

- Data: 2026-12-14
- Ambiente: Apple M3, Node v24.17.0, darwin

| Tamanho | Tags | Amostras | Ler e escrever (mediana) | Expressão regular (mediana) | Razão |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 KB | 15 | 301 | 0,55 ms | 0,01 ms | 47× |
| 10 KB | 144 | 101 | 4,6 ms | 0,10 ms | 48× |
| 100 KB | 1434 | 31 | 57,7 ms | 1,00 ms | 58× |
| 1 MB | 14676 | 9 | 0,75 s | 14,3 ms | 52× |

## Com partes

O mesmo texto dividido em partes: um livro que envolve um capítulo a cada oito tags, lido com o
registro de partes e escrito de volta. A razão compara com o texto sem partes do mesmo tamanho,
medido na mesma rodada.

| Tamanho | Tags | Partes | Amostras | Ler e escrever com partes (mediana) | Sem partes (mediana) | Razão |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 KB | 14 | 3 | 301 | 0,62 ms | 0,51 ms | 1,22× |
| 10 KB | 138 | 19 | 101 | 6,4 ms | 5,9 ms | 1,09× |
| 100 KB | 1379 | 174 | 31 | 85,5 ms | 65,8 ms | 1,30× |
| 1 MB | 14099 | 1764 | 9 | 0,92 s | 0,82 s | 1,13× |
