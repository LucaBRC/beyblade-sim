// claude---(cambaleio-folga)
// O cambaleio e o "duro" do arcade, bey a bey: contra o Flame Libra no BB-10, 4 sementes, 8 s, a cada 10 ticks com
// giro > 250 rad/s. Mede a nutação (ângulo eixo × L̂), a inclinação do eixo, a velocidade horizontal e o raio do centro.
// Configurações: fisica (sem arcade), arcade com o amortecimento do eixo em 0 e o do tuning (ou --k K).
//   node src/tools/diag/cambaleio/folga.ts [--k 100] [--folga GRAUS] [--sementes 4]   (--folga: o toggle; 0 = sem folga, como antes)
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarArcade, comArcade } from '../../../content/compilar-arcade.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';
import { criarContexto } from '../../visao/batalha.ts';
import { lancamento, perturbar } from '../../bancada/lancamentos.ts';
import { sen } from '../../../core/trig/index.ts';
import { criarPrng } from '../../../core/prng.ts';
import { enfileirar, passo, DT } from '../../../sim/mundo.ts';
import { criarMundoDeJogo } from '../../../regras/mundo.ts'; // claude---(a2-ganchos)
import { eixo, giro } from '../../../sim/corpo.ts';
import { SEM_ARCADE } from '../../../regras/arcade.ts';
import type { RegrasArcade } from '../../../regras/arcade.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';
import { percentil } from '../percentis.ts';

const args = process.argv.slice(2);
const opcao = (n: string): string | undefined => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const SEMENTES = Number(opcao('sementes') ?? 4), T = 8, GRAU = 180 / Math.PI;
const BEYS = [
  'storm-pegasus-105rf', 'galaxy-pegasus-w105r2f', 'meteo-l-drago-lw105lf', 'l-drago-destroy-f-s', 'blitz-striker-100rsf', 'ray-unicorno-d125cs',
  'earth-eagle-145wd'
];
const ALVO = 'flame-libra-t125es';

const dados = await carregarDadosNode();
const ctx = criarContexto(dados);
const base = compilarArcade(dados);
const kTuning = base.regras.amortecimento ?? 0;
const folga = Number(opcao('folga') ?? 0), senFolga = folga > 0 ? sen(folga * Math.PI / 180) : 0;
const CONFIGS: [string, RegrasArcade | null][] = [
  ['fisica', null],
  ['arcade k0', { ...base.regras, amortecimento: 0, senFolga: 0 }],
  [`arcade k${opcao('k') ?? kTuning} folga${folga}°`, { ...base.regras, amortecimento: Number(opcao('k') ?? kTuning), senFolga }],
];

const p = (xs: number[], q: number): string => (xs.length ? percentil([...xs].sort((a, b) => a - b), q) : NaN).toFixed(2);
console.log('bey | config | nutação p50/p90 ° | inclinação p50/p90 ° | vel. p50 m/s | raio p50/p90 mm');
for (const id of BEYS) {
  for (const [nome, regras] of CONFIGS) {
    const nut: number[] = [], incl: number[] = [], vel: number[] = [], raio: number[] = [];
    for (let s = 1; s <= SEMENTES; s++) {
      const specs = [id, ALVO].map((b, lado) => {
        const spec = compilarBey(b, dados);
        return regras ? comArcade(spec, { ...base, regras }, lado) : spec;
      }) as [BeySpec, BeySpec];
      const m = criarMundoDeJogo({ chao: ctx.chao, beys: specs, semente: s * 7919, materiais: ctx.materiais, arena: ctx.arena, arcade: regras ?? SEM_ARCADE });
      const prng = criarPrng(s * 7919);
      specs.forEach(
        (spec, lado) => enfileirar(
          m, { tick: 0, tipo: 'lancar', corpo: lado, params: perturbar(lancamento(spec, lado as 0 | 1, 'normal', ctx.omegaLancador), prng) }
        )
      );
      for (let t = 0; t < T / DT; t++) {
        passo(m);
        const c = m.corpos[0]!;
        if (!c.ativo) break;
        if (t % 10 || t * DT < 0.5 || Math.abs(giro(c)) < 250) continue;
        const e = eixo(c), L = c.L, nL = Math.hypot(L.x, L.y, L.z), sg = (e.x * L.x + e.y * L.y + e.z * L.z) >= 0 ? 1 : -1;
        const d = Math.max(-1, Math.min(1, sg * (e.x * L.x + e.y * L.y + e.z * L.z) / nL));
        nut.push(Math.acos(d) * GRAU);
        incl.push(Math.acos(Math.min(1, Math.abs(e.y))) * GRAU);
        vel.push(Math.hypot(c.v.x, c.v.z));
        raio.push(Math.hypot(c.p.x, c.p.z) * 1000);
      }
    }
    console.log(`${id} | ${nome} | ${p(nut, 50)}/${p(nut, 90)} | ${p(incl, 50)}/${p(incl, 90)} | ${p(vel, 50)} | ${p(raio, 50)}/${p(raio, 90)}`);
  }
}
