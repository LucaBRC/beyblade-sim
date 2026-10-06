// claude---(f4-macio)
// Revisão total F4: o contato macio (mola por material, desligado em data/fisica.ts) foi descartado quando o especulativo rígido
// segurava os beys antes do toque. Com o fechamento geométrico (fisica.choqueFechamentoGeometrico = 1) nos dois lados, o duelo da
// bancada com o macio DESLIGADO × LIGADO (comMacioLigado, override em memória do objeto de dados), por par e por dt. Por semente:
// perda de giro do atacante 20 ms depois do 1º choque (estado do tick anterior), Δv do alvo, a maior penetração dos pontos
// macios bey × bey (mm: a mola age?), o maior aumento de energia (cinética + potencial) de um tick na janela e quantos ticks
// da janela têm ponto macio penetrando.
// Depois, a 2 kHz, o duelo inteiro até 3 s: em quantas sementes a mola age em algum momento, o total de ticks e a maior
// penetração (bey × bey), o giro do atacante e do alvo aos 3 s e o ring-out.
//   node src/tools/diag/f4-macio/medir.ts [--sementes 10] [--hz 2000,8000]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada, comandosDeLancamento } from '../../bancada/duelo.ts';
import { criarMundo, enfileirar, passo } from '../../../sim/mundo.ts';
import { eixo, energiaCinetica } from '../../../sim/corpo.ts';
import type { Corpo } from '../../../sim/corpo.ts';
import { dot } from '../../../core/vec3.ts';
import type { Dados } from '../../../content/carregar.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { comMacioLigado } from '../f2b/ligar-macio.ts';

const args = process.argv.slice(2);
const op = (n: string, p: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? (args[i + 1] as string) : p; };
const nSem = Number(op('sementes', '10')), hz = op('hz', '2000,8000').split(',').map(Number);
const ALVO = 'storm-pegasus-105rf';
const PARES: readonly (readonly [string, string, string])[] = [
  ['meteo-l-drago-lw105lf', ALVO, 'borracha: Meteo L-Drago × Storm'],
  ['lightning-l-drago-100hf', ALVO, 'borracha: Lightning L-Drago × Storm'],
  ['l-drago-destroy-f-s', ALVO, 'borracha: L-Drago Destroy × Storm'],
  [ALVO, 'rock-leone-145wb', 'controle metal × plástico: Storm × Rock Leone'],
];
const soInteiro = args.includes('--so-inteiro'); // só a 2ª tabela
const base = await carregarDadosNode();
const comGeo: Dados = { ...base, tuning: { ...base.tuning, 'fisica.choqueFechamentoGeometrico': 1 } };
const VARIANTES = [['macio desligado', comGeo], ['macio ligado', comMacioLigado(comGeo)]] as const;
const giro = (c: Corpo) => Math.abs(dot(c.L, eixo(c))) / c.spec.I3;
const energia = (m: { corpos: readonly Corpo[] }) => m.corpos.reduce((s, c) => s + energiaCinetica(c) + c.spec.massa * 9.81 * c.p.y, 0);
const mediana = (x: number[]) => { const s = [...x].sort((p, q) => p - q); return s.length ? (s[(s.length - 1) >> 1]! + s[s.length >> 1]!) / 2 : NaN; };
const pct = (x: number) => `${(100 * x).toFixed(1)}%`;

function duelo(dados: Dados, a: string, b: string, f: number, s: number) {
  const banc = criarBancada(dados), specs = [banc.spec(a), banc.spec(b)] as const;
  const m = criarMundo({ chao: banc.chao, beys: specs, semente: s, materiais: banc.materiais, arena: banc.arena, dt: 1 / f });
  for (const c of comandosDeLancamento(banc, specs, s)) enfileirar(m, c);
  const janela = Math.round(0.02 * f);
  let t0 = -1, antes = { ga: 0, gb: 0, vx: 0, vz: 0, e: 0 }, estado = antes, prof = 0, ticksMacio = 0, subida = 0;
  while (m.tick / f < 3) {
    const [a0, b0] = m.corpos as [Corpo, Corpo];
    estado = { ga: giro(a0), gb: giro(b0), vx: b0.v.x, vz: b0.v.z, e: energia(m) };
    const fatos = passo(m);
    const [a1, b1] = m.corpos as [Corpo, Corpo];
    if (t0 < 0 && fatos.some((x) => x.tipo === 'choque')) { t0 = m.tick; antes = estado; }
    if (t0 >= 0) {
      let pen = 0;
      for (const k of m.ultimoPasso?.coleta.contatos ?? []) if (k.b && k.macio && k.profundidade > pen) pen = k.profundidade;
      if (pen > 0) ticksMacio++;
      prof = Math.max(prof, pen); subida = Math.max(subida, (energia(m) - estado.e) / antes.e);
    }
    if (t0 >= 0 && m.tick === t0 + janela) {
      return {
        pa: 1 - giro(a1) / antes.ga, pb: 1 - giro(b1) / antes.gb, dv: Math.hypot(b1.v.x - antes.vx, b1.v.z - antes.vz), prof: prof * 1000, subida, ticksMacio
      };
    }
    if (!a1.ativo || !b1.ativo) break;
  }
  return null;
}

/** o duelo inteiro até 3 s: a mola age quando? (todos os ticks, não só a janela do 1º choque) */
function inteiro(dados: Dados, a: string, b: string, f: number, s: number) {
  const banc = criarBancada(dados), specs = [banc.spec(a), banc.spec(b)] as const;
  const m = criarMundo({ chao: banc.chao, beys: specs, semente: s, materiais: banc.materiais, arena: banc.arena, dt: 1 / f });
  for (const c of comandosDeLancamento(banc, specs, s)) enfileirar(m, c);
  let prof = 0, ticks = 0, par = 0;
  while (m.tick / f < 3 && (m.tick < 3 || m.corpos.every((c) => c.ativo))) {
    passo(m);
    let pen = 0, achou = false;
    for (const k of m.ultimoPasso?.coleta.contatos ?? []) if (k.b) { if (k.parMacio) achou = true; if (k.macio && k.profundidade > pen) pen = k.profundidade; }
    if (pen > 0) ticks++;
    if (achou) par++;
    prof = Math.max(prof, pen);
  }
  const [a1, b1] = m.corpos as [Corpo, Corpo];
  return { prof: prof * 1000, ticks, par, ga: a1.ativo ? giro(a1) : 0, gb: b1.ativo ? giro(b1) : 0, saiu: !a1.ativo || !b1.ativo };
}

console.log(rotulo(carimbar()), `BB-10, fisica.choqueFechamentoGeometrico = 1, ${nSem} sementes; medianas, exceto penetração e subida (máximo das sementes)`);
console.log('\npar | Hz | variante | perda atacante | perda alvo | Δv alvo (m/s) | penetração máx (mm) | ticks macio (mediana) | subida máx de energia (tick, relativa) | n');
for (const [a, b, nome] of soInteiro ? [] : PARES) for (const f of hz) for (const [v, dados] of VARIANTES) {
  const r = Array.from({ length: nSem }, (_, i) => duelo(dados, a, b, f, i + 1)).filter((x) => x !== null);
  const mx = (g: (x: (typeof r)[number]) => number) => Math.max(...r.map(g));
  console.log(
    `${nome} | ${f} | ${v} | ${pct(mediana(r.map((x) => x.pa)))} | ${pct(mediana(r.map((x) => x.pb)))} | ${
      mediana(r.map((x) => x.dv)).toFixed(2)
    } | ${mx((x) => x.prof).toFixed(3)} | ${mediana(r.map((x) => x.ticksMacio))} | ${mx((x) => x.subida).toExponential(1)} | ${r.length}`
  );
}

console.log('\nduelo inteiro, 2000 Hz, até 3 s (todos os ticks)');
console.log('par | variante | sementes com par macio (ponto macio no par, mesmo sem penetrar) | ticks de par macio (soma) | sementes com mola penetrando | ticks com mola penetrando (soma) | penetração máx (mm) | giro atacante 3 s (mediana, rad/s) | giro alvo 3 s | ring-out');
for (const [a, b, nome] of PARES) for (const [v, dados] of VARIANTES) {
  const r = Array.from({ length: nSem }, (_, i) => inteiro(dados, a, b, 2000, i + 1));
  console.log(
    `${nome} | ${v} | ${r.filter((x) => x.par > 0).length}/${r.length} | ${r.reduce((t, x) => t + x.par, 0)} | ${
      r.filter((x) => x.ticks > 0).length
    }/${r.length} | ${r.reduce((t, x) => t + x.ticks, 0)} | ${
      Math.max(...r.map((x) => x.prof)).toFixed(3)
    } | ${mediana(r.map((x) => x.ga)).toFixed(0)} | ${mediana(r.map((x) => x.gb)).toFixed(0)} | ${r.filter((x) => x.saiu).length}/${r.length}`
  );
}
