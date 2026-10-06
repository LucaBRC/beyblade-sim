// claude---(estadio-arena)
// Sanidade do estádio arena (não é alvo): Pegasus × L-Drago em N sementes, no arena e no bb10 para comparar.
// Física pura (bancada, rodarDuelo) e com a camada arcade da batalha (novaRodada/avancar). Teto de 75 s de sim.
// uso: node src/tools/diag/arena-sanidade.ts [n=20] [estadios=arena,bb10]
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { criarBancada, rodarDuelo } from '../bancada/duelo.ts';
import { avancar, criarContexto, novaRodada } from '../visao/batalha.ts';
import type { Fato } from '../../sim/comandos.ts';

const N = Number(process.argv[2] ?? 20);
const ESTADIOS = (process.argv[3] ?? 'arena,bb10').split(',');
const A = 'storm-pegasus-105rf', B = 'meteo-l-drago-lw105lf';
const TETO_S = 75;
const DT = 1 / 2000;

const dados = await carregarDadosNode();
if (dados.erros.length) throw new Error(dados.erros.join('; '));

interface Fim { s: number; tipo: string }

/** "saiu-bolso", "saiu-parede" (por cima), "parou" ou "teto". */
function fimDe(fatos: readonly Fato[], ticks: number, dt: number): Fim {
  const f = fatos.find((x) => x.tipo === 'saiu' || x.tipo === 'parou');
  if (!f) return { s: ticks * dt, tipo: 'teto' };
  const tipo = f.tipo === 'parou' ? 'parou' : f.saida === null ? 'saiu-parede' : 'saiu-bolso';
  return { s: f.tick * dt, tipo };
}

function resumo(rotulo: string, fins: Fim[]): string {
  const ss = fins.map((f) => f.s).sort((a, b) => a - b);
  const p = (q: number) => ss[Math.min(ss.length - 1, Math.floor(q * ss.length))]!.toFixed(1);
  const conta = new Map<string, number>();
  for (const f of fins) conta.set(f.tipo, (conta.get(f.tipo) ?? 0) + 1);
  const curtas = fins.filter((f) => f.s < 2).length;
  return `${rotulo.padEnd(16)} p10 ${p(0.1)} s · p50 ${p(0.5)} s · p90 ${p(0.9)} s · <2 s: ${curtas}/${fins.length} · ${
    [...conta].map(([k, v]) => `${k} ${v}`).join(', ')
  }`;
}

for (const id of ESTADIOS) {
  const banc = criarBancada(dados, id);
  const puras: Fim[] = [];
  for (let s = 1; s <= N; s++) {
    const d = rodarDuelo(banc, A, B, s, { tetoSegundos: TETO_S });
    puras.push(fimDe(d.fatos, d.ticks, d.mundo.dt));
  }
  console.log(resumo(`${id} física`, puras));

  const ctx = criarContexto(dados, id);
  const arcade: Fim[] = [];
  for (let s = 1; s <= N; s++) {
    const r = novaRodada(ctx, A, B, s);
    while (!r.resultado && r.mundo.tick * r.mundo.dt < TETO_S) avancar(r, ctx);
    arcade.push(fimDe(r.fatos, r.mundo.tick, r.mundo.dt ?? DT));
  }
  console.log(resumo(`${id} arcade`, arcade));
}
