// claude---(diagnostico-batalhas)
// A partida, não a rodada: com as rodadas medidas (medir.ts), monta partidas a 3 pontos (data/regras.ts: 1 ponto por
// ring out e por sleep out) reamostrando, com reposição, as rodadas do MESMO par, e mede o que a partida dá de drama:
// duração (com INTERVALO s entre rodadas para relançar), % de 3 × 0, % de virada (o vencedor esteve atrás no placar) e
// % de partidas que chegam ao match point dos dois lados (2 × 2). Empate e teto: 0 ponto, a rodada conta no tempo.
// uso: node src/tools/diag/diagnostico-batalhas/partida.ts <arquivo.jsonl ...>
import { readFileSync } from 'node:fs';
import { criarPrng, proximo } from '../../../core/prng.ts';
import type { Medida } from './rodada.ts';

const INTERVALO = 8, PARA_VENCER = 3, PARTIDAS_POR_PAR = 200;
const ms: Medida[] = process.argv.slice(2).flatMap((f) => readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as Medida));
const q = (xs: number[], p: number): number => [...xs].sort((a, b) => a - b)[Math.floor(p * xs.length)] ?? NaN;
const f = (x: number, c = 0): string => x.toFixed(c).replace('.', ',');
console.log('| variante | partida p25 / med / p75 (s) | rodadas (med) | 3 × 0 | virada | chega a 2 × 2 |\n|---|---|---|---|---|---|');
for (const v of [...new Set(ms.map((m) => m.variante))]) {
  const prng = criarPrng(7);
  const pares = new Map<string, Medida[]>();
  for (const m of ms.filter((x) => x.variante === v)) pares.set(`${m.a}|${m.b}`, [...(pares.get(`${m.a}|${m.b}`) ?? []), m]);
  const dur: number[] = [], rods: number[] = [];
  let zero = 0, virada = 0, dois = 0, n = 0;
  for (const rodadas of pares.values()) for (let k = 0; k < PARTIDAS_POR_PAR; k++) {
    const p = [0, 0];
    let t = 0, r = 0, atras = [false, false];
    while (p[0]! < PARA_VENCER && p[1]! < PARA_VENCER && r < 15) {
      const m = rodadas[Math.floor(proximo(prng) * rodadas.length)]!;
      t += (m.fim ?? 90) + INTERVALO; r++;
      // o lado é o medido (a de vermelho): a vantagem de um bey sobre o outro, nas 3 sementes, fica na partida
      if (m.perdedor !== null && m.como !== 'teto') p[1 - m.perdedor] = p[1 - m.perdedor]! + 1;
      if (p[0]! < p[1]!) atras[0] = true;
      if (p[1]! < p[0]!) atras[1] = true;
      if (p[0] === 2 && p[1] === 2) dois++;
    }
    const venc = p[0]! >= PARA_VENCER ? 0 : 1;
    n++; dur.push(t); rods.push(r);
    if (Math.min(p[0]!, p[1]!) === 0) zero++;
    if (atras[venc]) virada++;
    atras = [false, false];
  }
  console.log(
    `| ${v} | ${
      [0.25, 0.5, 0.75].map((x) => f(q(dur, x))).join(' / ')
    } | ${q(rods, 0.5)} | ${f((100 * zero) / n)}% | ${f((100 * virada) / n)}% | ${f((100 * dois) / n)}% |`
  );
}
