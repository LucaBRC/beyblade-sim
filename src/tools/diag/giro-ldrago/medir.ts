// claude---(perda-de-giro)
// L-Drago Destroy F:S: giro em 8 s (solo, N sementes) e a semente do dono (973229, × Fusion Hades), em física pura e no Arcade, com os
// consertos candidatos (nada vira padrão; a regra giroParede fica atrás do toggle e o contorno aparado é só contrafactual de spec aqui).
//   npm run medir -- diag:giro-ldrago -- --sementes 10 --corte 22.5
// "aparado": PC e borracha das faixas abaixo de 16 mm (o flare do core, antes do aro de metal) limitados a `corte` mm de raio.
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { ARCADE_NEUTRO, compilarArcade } from '../../../content/compilar-arcade.ts';
import { criarPrng } from '../../../core/prng.ts';
import { giro } from '../../../sim/corpo.ts';
import { regrasArcade } from '../../../regras/arcade.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';
import { enfileirar, passo, DT } from '../../../sim/mundo.ts';
import { criarMundoDeJogo } from '../../../regras/mundo.ts'; // claude---(a2-ganchos)
import { lancamento, perturbar } from '../../bancada/lancamentos.ts';
import { avancar, criarContexto, novaRodada, type Contexto, type Rodada } from '../../visao/batalha.ts';

const args = process.argv.slice(2);
const opcao = (n: string, p: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
const nSem = Number(opcao('sementes', '10')), corte = Number(opcao('corte', '22.5')) / 1000, RPM = 60 / (2 * Math.PI);
const LD = 'l-drago-destroy-f-s', HADES = 'fusion-hades-ad145swd', SEMENTE_DONO = 973229;

const aparar = (s: BeySpec): BeySpec => (
  { ...s, contorno: s.contorno.map((f) => (f.y1 > 0.016 ? f : { ...f, raios: f.raios.map((r, i) => (f.materiais[i] === 'metal' ? r : Math.min(r, corte))) })) }
);

const dados = await carregarDadosNode();
const ctx = criarContexto(dados, 'bb10');
const base = compilarArcade(dados);
interface Config { nome: string; fisica: boolean; parede: boolean; aparado: boolean }
const CONFIGS: Config[] = [
  { nome: 'física pura', fisica: true, parede: false, aparado: false },
  { nome: 'física + contorno aparado', fisica: true, parede: false, aparado: true },
  { nome: 'Arcade de hoje', fisica: false, parede: false, aparado: false },
  { nome: 'Arcade + giroParede', fisica: false, parede: true, aparado: false },
  { nome: 'Arcade + contorno aparado', fisica: false, parede: false, aparado: true },
  { nome: 'Arcade + giroParede + aparado', fisica: false, parede: true, aparado: true },
];
const arcadeDe = (c: Config) => (c.fisica ? ARCADE_NEUTRO : c.parede ? { ...base, regras: regrasArcade({ ...base.regras, giroParede: true }) } : base);

/** a rodada da batalha, com os specs trocados (mesmo lançamento perturbado da novaRodada) */
function rodadaComSpec(c: Config, a: string, b: string, semente: number): Rodada {
  const r = novaRodada(ctx, a, b, semente, arcadeDe(c));
  if (!c.aparado) return r;
  const specs: [BeySpec, BeySpec] = [aparar(r.specs[0]), r.specs[1]];
  const mundo = criarMundoDeJogo({ chao: ctx.chao, beys: specs, semente, materiais: ctx.materiais, arena: ctx.arena, arcade: r.mundo.arcade });
  const prng = criarPrng(semente);
  specs.forEach(
    (spec, lado) => enfileirar(
      mundo, { tick: 0, tipo: 'lancar', corpo: lado, params: perturbar(lancamento(spec, lado as 0 | 1, 'normal', ctx.omegaLancador), prng) }
    )
  );
  return { ...r, mundo, specs };
}

function solo(c: Config, semente: number, segundos: number): { ini: number; fim: number } {
  const r = novaRodada(ctx, LD, 'storm-pegasus-105rf', semente, arcadeDe(c));
  const spec = c.aparado ? aparar(r.specs[0]) : r.specs[0];
  const m = criarMundoDeJogo({ chao: ctx.chao, beys: [spec], semente, materiais: ctx.materiais, arena: ctx.arena, arcade: r.mundo.arcade });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: perturbar(lancamento(spec, 0, 'normal', ctx.omegaLancador), criarPrng(semente)) });
  let ini = 0;
  while (m.tick < segundos / DT) {
    const fatos = passo(m);
    if (!ini) ini = Math.abs(giro(m.corpos[0]!));
    if (fatos.some((x) => x.tipo === 'saiu' || x.tipo === 'parou')) break;
  }
  return { ini, fim: Math.abs(giro(m.corpos[0]!)) };
}

function dono(c: Config): string {
  const r = rodadaComSpec(c, LD, HADES, SEMENTE_DONO), pontos: Record<number, string> = {};
  let ini = 0, raio = 0, ticksBorda = 0;
  const rd = (k: Rodada['mundo']['corpos'][number]): number => Math.sqrt(k.p.x * k.p.x + k.p.z * k.p.z);
  while (!r.resultado && r.mundo.tick * DT < 8) {
    avancar(r, ctx);
    const l = r.mundo.corpos[0]!;
    if (!ini) ini = Math.abs(giro(l));
    if (rd(l) > 0.13) ticksBorda++;
    raio = Math.max(raio, rd(l));
    const t = r.mundo.tick * DT;
    for (const s of [1, 2, 4, 8]) if (Math.abs(t - s) < DT / 2) pontos[s] = (Math.abs(giro(l)) * RPM).toFixed(0);
  }
  const fim = r.resultado ? `${r.resultado.finalizacao} em ${(r.resultado.tick * DT).toFixed(1)} s` : 'segue em 8 s';
  return `${(ini * RPM).toFixed(0)} | ${
    [1, 2, 4, 8].map((s) => pontos[s] ?? '–').join(' / ')
  } | ${(raio * 1000).toFixed(0)} | ${((100 * ticksBorda) / r.mundo.tick).toFixed(0)} | ${fim}`;
}

console.log(`<!-- ${rotulo(carimbar())} BB-10, ${nSem} sementes solo 8 s, corte do contorno ${(corte * 1000).toFixed(1)} mm -->`);
console.log('\n| configuração | solo: início → fim em 8 s (rpm, média) | perda % | semente 973229: início rpm | rpm em 1 / 2 / 4 / 8 s | raio máx mm | % do tempo com r > 130 mm | fim |');
console.log(`|${'---|'.repeat(8)}`);
for (const c of CONFIGS) {
  const rs = Array.from({ length: nSem }, (_, i) => solo(c, i + 1, 8));
  const ini = rs.reduce((a, s) => a + s.ini, 0) / nSem, fim = rs.reduce((a, s) => a + s.fim, 0) / nSem;
  console.log(`| ${c.nome} | ${(ini * RPM).toFixed(0)} → ${(fim * RPM).toFixed(0)} | ${(100 * (1 - fim / ini)).toFixed(0)} | ${dono(c)} |`);
}
