// claude---(ima-centro)
// Antes × depois do "ímã do centro" na BATALHA (novaRodada + avancar, preset Arcade = data/tuning), por par, com o toggle
// `arcade.imaCentro.ligado` desligado e ligado. Medida pesada: pela fila.
//   npm run medir -- diag:ima-centro -- [--sementes 16] [--teto 30] [--tuning chave=valor,chave=valor] [--par 0..3] [--so-ligado]
// Pares: os 3 do briefing e o do dono (par 3 = L-Drago Destroy × Fusion Hades), este com a semente dele (973229) à parte.
// Colunas: ring outs < 5 s (a queixa), ring outs totais, duração p50 (teto = TETO s), velocidade p50 na borda (beys ativos com
// r > 0,7 do raio de fora, amostrados a cada 0,1 s) e a fração do tempo dos beys ativos que passa na borda.
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import { avancar, criarContexto, novaRodada } from '../../visao/batalha.ts';
import { DT } from '../../../sim/mundo.ts';
import { percentil } from '../percentis.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const PARES: readonly (readonly [string, string])[] = [
  ['storm-pegasus-105rf', 'rock-leone-145wb'], ['meteo-l-drago-lw105lf', 'flame-libra-t125es'],
  ['l-drago-destroy-f-s', 'fusion-hades-ad145swd'], ['l-drago-destroy-f-s', 'fusion-hades-ad145swd'],
];
const args = process.argv.slice(2);
const opcao = (nome: string, padrao: number): number => { const i = args.indexOf(`--${nome}`); return i >= 0 ? Number(args[i + 1]) : padrao; };
const SO_LIGADO = args.includes('--so-ligado'), SEMENTES = opcao('sementes', 16), TETO = opcao('teto', 30), SO_PAR = opcao('par', -1), BORDA = 0.7,
SEMENTE_DONO = 973229;

const dados = await carregarDadosNode();
const iT = args.indexOf('--tuning'); // sobrepõe o data/tuning só nesta medida (nada é gravado)
if (iT >= 0) for (const kv of args[iT + 1]!.split(',')) { const [k, x] = kv.split('='); dados.tuning[k!] = Number(x); }
const ctx = criarContexto(dados);
const cada = Math.round(0.1 / DT);

interface Linha { cedo: number; saidas: number; n: number; dur: number[]; vBorda: number[]; amostras: number }
function medir(a: string, b: string, sementes: readonly number[], ligado: boolean): Linha {
  const arcade = compilarArcade({ ...dados, tuning: { ...dados.tuning, 'arcade.imaCentro.ligado': ligado ? 1 : 0 } });
  const L: Linha = { cedo: 0, saidas: 0, n: sementes.length, dur: [], vBorda: [], amostras: 0 };
  for (const s of sementes) {
    const r = novaRodada(ctx, a, b, s, arcade);
    while (!r.resultado && r.mundo.tick < TETO / DT) {
      avancar(r, ctx);
      if (r.mundo.tick % cada) continue;
      for (const c of r.mundo.corpos) {
        if (!c.ativo) continue;
        L.amostras++;
        if (Math.sqrt(c.p.x * c.p.x + c.p.z * c.p.z) <= BORDA * ctx.arena.raioFora) continue;
        L.vBorda.push(Math.sqrt(c.v.x * c.v.x + c.v.z * c.v.z));
      }
    }
    const t = (r.resultado?.tick ?? r.mundo.tick) * DT;
    L.dur.push(r.resultado ? t : TETO);
    if (r.resultado?.finalizacao === 'ring-out') { L.saidas++; if (t < 5) L.cedo++; }
  }
  return L;
}
const p50 = (x: number[]): string => (x.length ? percentil([...x].sort((u, w) => u - w), 50).toFixed(2) : '—');
const fmt = (L: Linha): string => `cedo ${L.cedo}/${L.n} (${
  ((100 * L.cedo) / L.n).toFixed(0)
}%) · ring outs ${L.saidas}/${L.n} · dur p50 ${p50(L.dur)} s · v borda p50 ${p50(L.vBorda)} m/s (${
  ((100 * L.vBorda.length) / Math.max(1, L.amostras)).toFixed(0)
}% do tempo na borda)`;

console.log(
  `[medida] ${rotulo(carimbar())} ${
    iT >= 0 ? `tuning ${args[iT + 1]}` : 'tuning de data/tuning'
  }; teto ${TETO} s; borda = r > ${BORDA}·${(ctx.arena.raioFora * 1000).toFixed(0)} mm`
);
const g = (k: string): number => dados.tuning[k] as number;
console.log(
  `ímã: aceleracao ${g('arcade.imaCentro.aceleracao')} m/s² · inicio ${g('arcade.imaCentro.inicio')} · vReferencia ${g('arcade.imaCentro.vReferencia')} m/s`
);
const t0 = performance.now();
PARES.forEach(([a, b], i) => {
  if (SO_PAR >= 0 && SO_PAR !== i) return;
  const sem = i === 3 ? [SEMENTE_DONO] : Array.from({ length: SEMENTES }, (_, k) => (k + 1) * 7919);
  console.log(`\n${a} × ${b}${i === 3 ? ` (semente do dono ${SEMENTE_DONO})` : `, ${SEMENTES} sementes`}`);
  if (!SO_LIGADO) console.log(`  desligado: ${fmt(medir(a, b, sem, false))}`);
  console.log(`  ligado:    ${fmt(medir(a, b, sem, true))}`);
});
console.log(`\n${((performance.now() - t0) / 1000).toFixed(0)} s de máquina`);
