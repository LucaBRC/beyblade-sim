# O β_I do T3 depois da B final: a regra, escrita ANTES de medir (Crivo, crítica da B final, 07-10-2026)

Por quê: na B final, o g do T3 bateu no teto gMax 1,5 em 15,5% dos impactos do elenco (C00), contra a régua de 5% fixada antes. O teto virou
regra em vez de cortar a cauda; pela régua, volta o β_I. O gMax 1,5 fica como guarda dos extremos depois do β_I novo. O ganho fica 0 (decidido,
não se reabre).

## (a) Instrumento (código, sem medida)

O `duelarContandoTeto` (src/tools/diag/triangulo/teto.ts) grava, por impacto bey × bey, as **entradas cruas** do g no 1º tick: |L_i|, |L_j| (os L
de antes do solver) e DEF_i dos 2 corpos. O g é uma função pura delas (`fatorEquilibrio`, `fatorDefesa`, src/regras), então recalcula-se para
qualquer (β_I, kD) sem rodar o sim (`gradeBeta`, src/tools/diag/triangulo/grade-beta.ts).

## (b) Uma medida (pela fila, quando o maestro liberar)

O triângulo da C00 (`arcade.atributos.modelo=2`, ganho 0; passo 1, 4 sementes, 768 duelos: as mesmas da B final), com as entradas gravadas.

## (c) Conta offline na grade, e a escolha

- Grade: **β_I ∈ {2; 1,5; 1; 0,5} × kD ∈ {0,5; 0}** (8 combinações). β_I < 2 é novo: a varredura da spec ({2, 4}) vai para o lado errado do teto.
- Por combinação, sobre as entradas gravadas (os 2 corpos de cada impacto): a **fração de impactos com o g cru > 1,5** (o maior dos 2, como na
  régua da B final) e o **efeito do T3** = a média de |ln g| (os 2 corpos, o g preso no gMax 1,5).
- **Passam** as combinações com a fração ≤ 5%. **Ganha** a de maior efeito do T3. **Empate** (efeitos dentro de 10% relativo do maior) → o kD
  0,5 (guarda a metade "DEF alta" do T3); persistindo, o maior β_I.
- **Nenhuma passa:** β_I 0,5 com kD 0, e o caso vai ao dono.

## (d) Confirmação

Um triângulo da C00 com a combinação escolhida (as trajetórias mudam com o β_I), pela fila:
- **fração no teto ≤ 5% → o T3 fecha** com essa combinação (vira o padrão do v4: `arcade.v4.tombo.inclinacao` e `.kD`);
- **> 5%** → desce **uma vez** para a próxima da lista (a ordem da escolha acima) e confirma de novo; se falhar outra vez (2 falhas), **vai ao dono**.
- As 6 metas do triângulo são **informação** (não decidem: a decisão do ganho não se reabre).
