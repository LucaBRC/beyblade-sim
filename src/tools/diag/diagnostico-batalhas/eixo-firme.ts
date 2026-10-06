// claude---(teto-devolucao)
// Por que o eixo firme (arcade.estabilidade.amortecimento, `alinhar`) gasta giro na ponta: do mesmo estado (t0), troca as regras
// por física pura + só o eixo firme (k) e mede, até t1, o |L| do bey B, a inclinação média do eixo e o ângulo eixo × L.
// uso: node src/tools/diag/diagnostico-batalhas/eixo-firme.ts [--folga 2] [--s 8] [--t0 22.6] [--t1 23.6] [--tuning '{}'] [--ks 0,10,31,100]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarContexto, novaRodada, avancar } from '../../visao/batalha.ts';
import { DT } from '../../../sim/mundo.ts';
import { SEM_ARCADE } from '../../../regras/arcade.ts';
import type { RegrasArcade } from '../../../regras/arcade.ts';
import { eixo } from '../../../sim/corpo.ts';
import type { Corpo } from '../../../sim/corpo.ts';
import { dot } from '../../../core/vec3.ts';

const arg = (n: string, p: string): string => { const i = process.argv.indexOf(n); return i < 0 ? p : (process.argv[i + 1] as string); };
const lidos = await carregarDadosNode();
const ctx = criarContexto({ ...lidos, tuning: { ...lidos.tuning, ...(JSON.parse(arg('--tuning', '{}')) as Record<string, number>) } });
const s = Number(arg('--s', '8')), t0 = Number(arg('--t0', '22.6')), t1 = Number(arg('--t1', '23.6'));
// --folga (graus): o eixo firme só age acima dessa folga (arcade.estabilidade.folga); 0 = sempre (sem e cos de literais: só pequenos ângulos)
const SEN_FOLGA = Math.min(1, (Number(arg('--folga', '0')) * Math.PI) / 180);
const nL = (c: Corpo): number => Math.hypot(c.L.x, c.L.y, c.L.z);
const graus = (cos: number): number => (Math.acos(Math.min(1, Math.abs(cos))) * 180) / Math.PI;
for (const k of arg('--ks', '0,10,31,100').split(',').map(Number)) {
  const r = novaRodada(ctx, arg('--a', 'rock-leone-145wb'), arg('--b', 'storm-pegasus-105rf-v2'), s);
  while (r.mundo.tick * DT < t0) avancar(r, ctx);
  (r.mundo as { arcade: RegrasArcade }).arcade = { ...SEM_ARCADE, amortecimento: k === 0 ? null : k, senFolga: SEN_FOLGA };
  const c = r.mundo.corpos[1] as Corpo, L0 = nL(c);
  let n = 0, incl = 0, eL = 0;
  while (r.mundo.tick * DT < t1 && !r.resultado) {
    avancar(r, ctx);
    const e = eixo(c);
    n++; incl += graus(e.y); eL += graus(dot(e, c.L) / nL(c));
  }
  console.log(
    `eixo firme ${String(k).padStart(3)}/s: |L| ${
      ((100 * (nL(c) - L0)) / L0).toFixed(2)
    }% em ${(t1 - t0).toFixed(1)} s · inclinação média ${(incl / n).toFixed(2)}° · eixo × L ${(eL / n).toFixed(2)}°`
  );
}
