// claude---(arcade-feel)
// Quanto o bey inclina, gira e anda no BB-10: os 10 beys sozinhos e alguns pares, com a física pura e com a camada
// arcade da batalha (compilarArcade). Nos instantes 0,5 / 1 / 2 / 5 / 10 s: ângulo do eixo com a vertical, ângulo do
// L com a vertical, nutação (eixo × L̂), |giro| e velocidade horizontal do centro de massa, p50 e p90.
//   node src/tools/diag/arcade-feel/inclinacao.ts [--sementes 3] [--modos fisica,arcade,lanc0] [--so solo|pares]
//                                                [--firmeza F] [--tracao T] [--por-bey]
// Modos: fisica = a física pura; arcade = as regras e o ar da batalha; lanc0 = a física pura lançada em pé (inclinação
// 0 no lançamento; o resto da perturbação igual), para separar o que vem do lançamento. --firmeza/--tracao sobrepõem
// as regras do modo arcade (só em memória).
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { compilarArcade, comArcade } from '../../../content/compilar-arcade.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';
import { criarContexto } from '../../visao/batalha.ts';
import { lancamento, perturbar } from '../../bancada/lancamentos.ts';
import { criarPrng } from '../../../core/prng.ts';
import { enfileirar, passo, DT } from '../../../sim/mundo.ts';
import { criarMundoDeJogo } from '../../../regras/mundo.ts'; // claude---(a2-ganchos)
import { eixo, giro } from '../../../sim/corpo.ts';
import type { Corpo } from '../../../sim/corpo.ts';
import type { RegrasArcade } from '../../../regras/arcade.ts';
import { percentil } from '../percentis.ts';
import { comFila } from '../saida/fila-diag.ts';

const args = process.argv.slice(2);
const opcao = (nome: string): string | undefined => { const i = args.indexOf(`--${nome}`); return i >= 0 ? args[i + 1] : undefined; };
const SEMENTES = Number(opcao('sementes') ?? 3);
const MODOS = (opcao('modos') ?? 'fisica,arcade,lanc0').split(',');
const INSTANTES = [0.5, 1, 2, 5, 10];
const PARES: [string, string][] = [
  ['storm-pegasus-105rf', 'rock-leone-145wb'], ['meteo-l-drago-lw105lf', 'galaxy-pegasus-w105r2f'],
  ['earth-eagle-145wd', 'flame-libra-t125es'], ['dark-bull-h145sd', 'ray-unicorno-d125cs'],
];
const GRAU = 180 / Math.PI;

interface Amostra { incl: number; inclL: number; nut: number; giro: number; vh: number }
const angulo = (x: number, y: number, z: number): number => Math.acos(Math.max(-1, Math.min(1, y / Math.hypot(x, y, z)))) * GRAU;

function amostrar(c: Corpo): Amostra {
  const e = eixo(c), L = c.L, nL = Math.hypot(L.x, L.y, L.z), s = L.y >= 0 ? 1 : -1;
  const cosNut = nL > 0 ? (s * (e.x * L.x + e.y * L.y + e.z * L.z)) / nL : 1;
  return {
    incl: angulo(e.x, e.y, e.z), inclL: angulo(s * L.x, s * L.y, s * L.z),
    nut: Math.acos(Math.max(-1, Math.min(1, Math.abs(cosNut)))) * GRAU, giro: Math.abs(giro(c)), vh: Math.hypot(c.v.x, c.v.z),
  };
}

const ordenar = (x: number[]) => [...x].sort((a, b) => a - b);
const med = (x: number[]) => percentil(ordenar(x), 50);
const fmt = (x: number, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : '-').padStart(5);
function par(x: number[], d = 1): string { const o = ordenar(x); return `${fmt(percentil(o, 50), d)} / ${fmt(percentil(o, 90), d)}`; }
function linha(t: number, a: Amostra[]): string {
  return `${t.toFixed(1).padStart(4)} | ${String(a.length).padStart(2)} | ${par(a.map((x) => x.incl)).padStart(21)} | ${
    par(a.map((x) => x.inclL)).padStart(18)
  } | ` +
    `${par(a.map((x) => x.nut)).padStart(19)} | ${par(a.map((x) => x.giro), 0).padStart(20)} | ${par(a.map((x) => x.vh), 3).padStart(21)}`;
}

await comFila(`arcade-feel inclinacao ${args.join(' ')}`, async () => {
  const c = carimbar();
  console.log(`[arcade-feel] ${rotulo(c)} · ${c.ramo} · ${c.quando} · inclinacao ${args.join(' ')}`);
  const dados = await carregarDadosNode();
  const ctx = criarContexto(dados);
  const base = compilarArcade(dados);
  const extra: Partial<Record<string, number>> = {};
  if (opcao('firmeza') !== undefined) extra.firmeza = Number(opcao('firmeza'));
  if (opcao('tracao') !== undefined) extra.tracaoPonta = Number(opcao('tracao'));
  const regrasArcade = { ...base.regras, ...extra } as RegrasArcade;
  console.log(`regras arcade: ${JSON.stringify(regrasArcade)} · escalaAr ${base.escalaAr}`);
  const ids = [...dados.beys.keys()];
  const cache = new Map<string, BeySpec>();
  const specDe = (id: string): BeySpec => { let s = cache.get(id); if (!s) cache.set(id, (s = compilarBey(id, dados))); return s; };

  /** amostras[t][...] de um cenário (beys lançados juntos), parando no 1º que sai ou para */
  function rodar(lista: string[], modo: string, semente: number, porBey: Map<string, Amostra[][]>, janelas: number[][]): Amostra[][] {
    const arc = modo === 'arcade';
    const specs = lista.map((id) => (arc ? comArcade(specDe(id), base) : specDe(id)));
    const m = criarMundoDeJogo({ chao: ctx.chao, beys: specs, semente, materiais: ctx.materiais, arena: ctx.arena, ...(arc ? { arcade: regrasArcade } : {}) });
    const prng = criarPrng(semente);
    specs.forEach((spec, lado) => {
      const p = perturbar(lancamento(spec, lado as 0 | 1, 'normal', ctx.omegaLancador), prng);
      enfileirar(m, { tick: 0, tipo: 'lancar', corpo: lado, params: modo === 'lanc0' ? { ...p, inclinacao: 0 } : p });
    });
    const saida: Amostra[][] = INSTANTES.map(() => []);
    let k = 0, vivo = true;
    const soma = specs.map(() => [0, 0, 0, 0]); // v horizontal média: soma e n em 0–3 s e em 3–10 s, a cada 10 ticks
    for (let tick = 1; k < INSTANTES.length && vivo; tick++) {
      const fatos = passo(m);
      if (fatos.some((f) => f.tipo === 'saiu' || f.tipo === 'parou')) vivo = false;
      if (vivo && tick % 10 === 0) m.corpos.forEach(
        (corpo, i) => { const j = tick * DT <= 3 ? 0 : 2; soma[i]![j]! += Math.hypot(corpo.v.x, corpo.v.z); soma[i]![j + 1]!++; }
      );
      if (vivo && Math.abs(tick * DT - (INSTANTES[k] as number)) < DT / 2) {
        m.corpos.forEach((corpo, i) => {
          const a = amostrar(corpo);
          saida[k]!.push(a);
          const pb = porBey.get(lista[i] as string);
          if (pb) pb[k]!.push(a);
        });
        k++;
      }
    }
    for (const [s03, n03, s310, n310] of soma) { if (n03) janelas[0]!.push(s03! / n03); if (n310) janelas[1]!.push(s310! / n310!); }
    return saida;
  }

  const cenarios: { nome: string; listas: string[][] }[] = [];
  if (opcao('so') !== 'pares') cenarios.push({ nome: 'solo (10 beys)', listas: ids.map((id) => [id]) });
  if (opcao('so') !== 'solo') cenarios.push({ nome: `pares (${PARES.length})`, listas: PARES });
  for (const cen of cenarios) {
    for (const modo of MODOS) {
      const tudo: Amostra[][] = INSTANTES.map(() => []);
      const porBey = new Map<string, Amostra[][]>(ids.map((id) => [id, INSTANTES.map(() => [])]));
      const janelas: number[][] = [[], []];
      for (const lista of cen.listas) for (let s = 1; s <= SEMENTES; s++) rodar(lista, modo, s, porBey, janelas).forEach((a, k) => tudo[k]!.push(...a));
      console.log(`\n## ${cen.nome} · ${modo} · ${SEMENTES} sementes`);
      console.log('   t |  n | incl eixo p50/p90 (°) | incl L p50/p90 (°) | nutação p50/p90 (°) | giro p50/p90 (rad/s) | v horiz p50/p90 (m/s)');
      INSTANTES.forEach((t, k) => console.log(linha(t, tudo[k]!)));
      console.log(
        `  v horiz média 0–3 s p50/p90 ${par(janelas[0]!, 3)} (n ${janelas[0]!.length}) · 3–10 s ${par(janelas[1]!, 3)} (n ${janelas[1]!.length}) m/s`
      );
      if (args.includes('--por-bey') && cen.listas[0]!.length === 1) {
        for (const id of ids) console.log(
          `  ${id.padEnd(26)} ` + INSTANTES.map(
            (t, k) => { const a = porBey.get(id)![k]!; return `${t}s ${a.length ? fmt(med(a.map((x) => x.incl))) : '  - '}°`; }
          ).join('  ')
        );
      }
    }
  }
});
