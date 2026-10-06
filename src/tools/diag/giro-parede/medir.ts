// claude---(perda-de-giro)
// Perda de giro por batida de parede, por choque bey × bey e pela ponta, numa batalha Arcade no BB-10 (4 pares × N sementes).
//   npm run medir -- diag:giro-parede -- --sementes 4 [--parede 0|1] [--pares 0-3] [--l-drago]
// --parede 1: liga o desconto de giro na parede (regra giroParede). Fração = % do giro do bey logo antes do episódio (média e pior caso).
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import { regrasArcade } from '../../../regras/arcade.ts';
import { DT } from '../../../sim/mundo.ts';
import { avancar, criarContexto, novaRodada } from '../../visao/batalha.ts';
import { CONFRONTOS, REFERENCIA, TETO_S } from '../fins/tipos.ts';
import { ColetorParede, type Episodio } from './coletor.ts';

const args = process.argv.slice(2);
const opcao = (n: string, p: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
const nSem = Number(opcao('sementes', '4')), parede = opcao('parede', '0') === '1';
const [de, ate] = opcao('pares', '0-3').split('-').map(Number) as [number, number];
const RPM = 60 / (2 * Math.PI);
const pct = (e: Episodio): number => (e.antes > 0 ? (100 * e.perda) / e.antes : 0);
const media = (v: number[]): number => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0);

const dados = await carregarDadosNode();
const ctx = criarContexto(dados, 'bb10');
const base = compilarArcade(dados);
const arcade = parede ? { ...base, regras: regrasArcade({ ...base.regras, giroParede: true }) } : base;
console.log(`<!-- ${rotulo(carimbar())} BB-10, Arcade, giroParede=${parede}, ${nSem} sementes -->`);
console.log(`| par | batidas de parede (n) | % do giro por batida de parede: média / pior | parede líquida (rpm) | parede bruta / devolvida (rpm) | choques bey×bey (n) | % por choque: média / pior | choque total (rpm) | ponta total (rpm) | piso total (rpm) | duração (s) |`);
console.log(`|${"---|".repeat(11)}`);
const lados: Pares = [];
type Pares = [string, string][];
for (let k = de; k <= ate; k++) { const [ia, ib] = CONFRONTOS[k]!; lados.push([REFERENCIA[ia]![1], REFERENCIA[ib]![1]]); }
if (args.includes('--l-drago')) lados.push(['l-drago-destroy-f-s', 'storm-pegasus-105rf'], ['l-drago-destroy-f-s', 'fusion-hades-ad145swd']);
for (const [a, b] of lados) {
  const pw: number[] = [], pb: number[] = [];
  let nw = 0, nb = 0; const t = { wb: 0, wd: 0, w: 0, b: 0, p: 0, f: 0, fim: 0, dur: 0 };
  for (let s = 1; s <= nSem; s++) {
    const r = novaRodada(ctx, a, b, s * 7919, arcade);
    const col = new ColetorParede();
    r.mundo.observador = col;
    while (!r.resultado && r.mundo.tick < TETO_S / DT) avancar(r, ctx);
    col.encerrar();
    for (let i = 0; i < 2; i++) {
      col.paredes[i]!.forEach((e) => pw.push(pct(e))); col.batidas[i]!.forEach((e) => pb.push(pct(e)));
      nw += col.paredes[i]!.length; nb += col.batidas[i]!.length;
      t.w += col.parede[i]!; t.wb += col.paredeBruto[i]!; t.wd += col.paredeDev[i]!; t.b += col.batida[i]!; t.p += col.ponta[i]!; t.f += col.piso[i]!;
    }
    t.dur += r.mundo.tick * DT;
  }
  const n = 2 * nSem, f = (x: number): string => ((x * RPM) / n).toFixed(0);
  console.log(
    `| ${a} × ${b} | ${nw} | ${media(pw).toFixed(2)} / ${
      Math.max(0, ...pw).toFixed(2)
    } | ${f(t.w)} | ${f(t.wb)} / ${f(t.wd)} | ${nb} | ${media(pb).toFixed(2)} / ${
      Math.max(0, ...pb).toFixed(2)
    } | ${f(t.b)} | ${f(t.p)} | ${f(t.f)} | ${(t.dur / nSem).toFixed(1)} |`
  );
}
