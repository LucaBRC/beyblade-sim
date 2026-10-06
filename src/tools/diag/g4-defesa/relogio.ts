// claude---(g4-defesa)
// O que o relógio da rodada (F2, game/relogio.ts) daria sobre os duelos já medidos: aos `s` segundos, quem tem a barra de giro maior por >= folga vence.
// Duelo que já tinha acabado antes de `s` conta pelo seu fim. Só lê os JSON; não roda sim.
//   node src/tools/diag/g4-defesa/relogio.ts <segundos=25> [folga=0.03] <json...>
import { readFileSync } from 'node:fs';
import { PASSO_S } from './duelo.ts';
import { textoTaxa } from './estatistica.ts';
import type { DueloG4 } from './trabalhador.ts';

const [s = '25', folga = '0.03', ...arquivos] = process.argv.slice(2);
const seg = Number(s), fol = Number(folga), i = seg / PASSO_S - 1;
const duelos = arquivos.flatMap((a) => (JSON.parse(readFileSync(a, 'utf8')) as { duelos: DueloG4[] }).duelos);
const grupos = new Map<string, DueloG4[]>();
for (const d of duelos) { const k = `${d.variante} ${d.defesa} × ${d.stamina}`; grupos.set(k, [...(grupos.get(k) ?? []), d]); }
console.log(`relógio de ${seg} s, folga ${fol} (barra = ω ÷ ω aos 0,2 s)`);
for (const [k, ds] of grupos) {
  let vS = 0, vD = 0, emp = 0, antes = 0;
  for (const d of ds) {
    const lS = d.ids[0] === d.stamina ? 0 : 1;
    const b = d.barra[i];
    if (!b) { antes++; if (d.vencedor === null) emp++; else if (d.vencedor === lS) vS++; else vD++; continue; } // acabou antes do relógio
    const dif = (b[lS] as number) - (b[1 - lS] as number);
    if (dif >= fol) vS++; else if (dif <= -fol) vD++; else emp++;
  }
  console.log(
    `${k}: stamina ${textoTaxa(vS, ds.length)} · defesa ${textoTaxa(vD, ds.length)} · empate ${emp}/${ds.length}${antes ? ` (${antes} já tinham acabado)` : ''}`
  );
}
