// claude---(ray-striker)
// Medida leve da ponta composta da CS (fisica.pontaCsComposta). Todas as variantes no MESMO corpo (o Ray Unicorno D125CS):
// CS composta (toggle ligado em memória) × CS de hoje × S × RF, no Arcade, lançadas em pé (0°), normal (10° ± 3°) e inclinada (25°),
// e um duelo curto no Arcade (CS composta × CS de hoje). Por variante: mediana [mín–máx] das sementes.
//   node src/tools/diag/ponta-cs/composta.ts [--sementes 10] [--segundos 5] [--so solo|duelo|giro] [--theta 12.7] [--incl 0,10,25]
// --so giro: solo a 25° até o fim do giro (use --segundos 60 e poucas sementes): o anel freia o fim de giro da CS?
// Colunas novas (observador-composta.ts): inclinação contra a normal LOCAL, fração acima de θc só na batida, anel × ápice, cola × desliza.
// Pela fila de medição (comFila); cada comando ≤ 600 s.
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';
import { DT } from '../../../sim/mundo.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada } from '../../bancada/duelo.ts';
import { criarContexto } from '../../visao/batalha.ts';
import { comFila } from '../saida/fila-diag.ts';
import { observador } from './observador-composta.ts';
import type { Extra } from './observador-composta.ts';
import { rodar } from './rodar.ts';
import type { Medida, Opcoes } from './rodar.ts';
import { resumo } from './tabela.ts';
import type { Resumo } from './tabela.ts';

const args = process.argv.slice(2);
const opcao = (n: string, p: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? (args[i + 1] as string) : p; };
const SEMENTES = Number(opcao('sementes', '10')), SEGUNDOS = Number(opcao('segundos', '5')), SO = opcao('so', 'todos');
const THETA = Number(opcao('theta', '12.7')), INCLS = opcao('incl', '0,10,25').split(',').map(Number);
const RAY = 'ray-unicorno-d125cs', REF_RF = 'storm-pegasus-105rf', REF_S = 'flame-sagittario-c145s';
if (![SEMENTES, SEGUNDOS, THETA].every((x) => Number.isFinite(x) && x > 0) || !INCLS.every(Number.isFinite)) throw new Error('números inválidos');
if (!['todos', 'solo', 'duelo', 'giro'].includes(SO)) throw new Error(`--so ${SO}: use solo, duelo ou giro`);

const num = (x: number, d: number): string => (Number.isFinite(x) ? x.toFixed(d) : '-');
const faixa = (r: Resumo, d: number): string => `${num(r.med, d)} [${num(r.min, d)}–${num(r.max, d)}]`;
const pct = (r: Resumo): string => (Number.isFinite(r.med) ? `${(100 * r.med).toFixed(0)}% [${(100 * r.min).toFixed(0)}–${(100 * r.max).toFixed(0)}]` : '-');

interface Rodada { readonly m: Medida; readonly x: Extra }

function linha(nome: string, rs: readonly Rodada[]): string {
  const m = (f: (r: Rodada) => number): Resumo => resumo(rs.map(f));
  const fins = ['saiu', 'parou', 'tempo'].map((k) => rs.filter((r) => r.m.fim === k).length).join('/');
  const c = [nome, faixa(m((r) => r.m.vh), 3), pct(m((r) => r.m.parado)), faixa(m((r) => r.m.incl), 1), faixa(m((r) => r.x.inclLocal), 1),
    pct(m((r) => r.x.acimaTc)), pct(m((r) => r.x.anel)), pct(m((r) => r.x.colaApice)), pct(m((r) => r.x.colaAnel)), faixa(m((r) => r.x.deslizAnel), 2),
    faixa(m((r) => r.m.t), 1), fins];
  return `| ${c.join(' | ')} |`;
}

const CAB = ['variante', 'vh (m/s)', 'parado', 'incl mundo (°)', 'incl local (°)', `local > θc na batida`, 'contato = anel', 'cola ápice', 'cola anel',
  'desliz anel (m/s)', 'até o fim (s)', 'saiu/parou/tempo'];
const cabecalho = (): string[] => [`| ${CAB.join(' | ')} |`, `|${CAB.map(() => '---').join('|')}|`];

await comFila(`ponta-cs composta ${args.join(' ')}`, async () => {
  const c = carimbar();
  console.log(`[ray-striker] ${rotulo(c)} · ${c.ramo} · ${c.quando} · composta ${args.join(' ')}`);
  if (c.sujo) console.log('[ray-striker] AVISO: há mudança sem commit; esta medida não vale como evidência de um commit');
  const dados = await carregarDadosNode();
  const banc = criarBancada(dados), ctx = criarContexto(dados), arcade = compilarArcade(dados);
  const ray = banc.spec(RAY);
  dados.tuning['fisica.pontaCsComposta'] = 1; // só em memória, só para compilar o Ray com o anel
  const composta: BeySpec = compilarBey(RAY, dados);
  delete dados.tuning['fisica.pontaCsComposta'];
  if (composta.ponta.anel === undefined) throw new Error('o toggle ligado não deu `anel` no Ray: a fiação do toggle está quebrada');
  const comPonta = (p: BeySpec['ponta']): BeySpec => ({ ...ray, ponta: p });
  const vars: [string, BeySpec][] = [['CS composta', composta], ['CS de hoje', ray], ['S (ponta da S no Ray)', comPonta(banc.spec(REF_S).ponta)],
    ['RF (ponta da RF no Ray)', comPonta(banc.spec(REF_RF).ponta)]];

  const rodarUma = (specs: readonly BeySpec[], semente: number, op: Omit<Opcoes, 'segundos' | 'limiares' | 'arcade' | 'aoPasso'>, segundos: number): Rodada => {
    const ob = observador(THETA, specs.length > 1);
    const m = rodar(ctx, specs, semente, { segundos, limiares: [8, 13], arcade, aoPasso: ob.aoPasso, ...op });
    return { m, x: ob.extra() };
  };
  const todas = (spec: readonly BeySpec[], op: Parameters<typeof rodarUma>[2], segundos: number): Rodada[] =>
    Array.from({ length: SEMENTES }, (_, i) => rodarUma(spec, i + 1, op, segundos));

  if (SO === 'todos' || SO === 'solo') {
    for (const g of INCLS) {
      console.log(`\n## solo · arcade · lançada a ${g}° · ${SEMENTES} sementes · ${SEGUNDOS} s · mediana [mín–máx]\n`);
      const op = g === 0 ? { emPe: true } : { inclGraus: g };
      console.log([...cabecalho(), ...vars.map(([n, s]) => linha(n, todas([s], op, SEGUNDOS)))].join('\n'));
    }
  }
  if (SO === 'giro') {
    console.log(`\n## solo · arcade · 25° · giro até o fim · ${SEMENTES} sementes · até ${SEGUNDOS} s\n`);
    console.log([...cabecalho(), ...vars.map(([n, s]) => linha(n, todas([s], { inclGraus: 25 }, SEGUNDOS)))].join('\n'));
  }
  if (SO === 'todos' || SO === 'duelo') {
    console.log(`\n## duelo curto · arcade · CS composta (lado 0) × CS de hoje (lado 1) · ${SEMENTES} sementes · ${SEGUNDOS} s\n`);
    const rs = todas([composta, ray], {}, SEGUNDOS);
    console.log([...cabecalho(), linha('CS composta (lado 0)', rs)].join('\n'));
    const antes = (a: number, b: number): boolean => !Number.isNaN(a) && (Number.isNaN(b) || a < b);
    const ganha = rs.filter((r) => antes(r.x.fimTick[1], r.x.fimTick[0])).length, perde = rs.filter((r) => antes(r.x.fimTick[0], r.x.fimTick[1])).length;
    console.log(`\nquem acaba primeiro: a composta ${perde} × ${ganha} a CS de hoje (${SEMENTES - perde - ganha} sem fim nos ${SEGUNDOS} s); `
      + `1º choque mediano: ${num(resumo(rs.map((r) => r.x.choque * DT)).med, 2)} s`);
  }
});
