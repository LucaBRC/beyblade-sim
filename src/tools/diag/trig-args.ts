// claude---(trig)
// Faixas reais dos argumentos das transcendentais, por ponto de chamada (Tarefa 10a):
//   node src/tools/diag/trig-args.ts
// Roda os replays de tests/replays/ (os 6 de cima e o sem-manifold, com o manifold desligado, que exercita
// contato-beys e contato-roda-chao) e um duelo extra de 30 s (Leone × Libra, semente 2), com o gancho de
// trig-args-gancho.ts trocando cada Math.sin/cos/... do sim, core e content por uma sonda. Confere os hashes com os dos
// JSON (a sonda tem de ser transparente) e imprime o |arg| máximo e o mínimo não nulo de cada argumento por ponto.
// Pega o cadeado da fila comum (não dá para criar script no package.json) e começa com o carimbo do commit.

import { register } from 'node:module';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { abrirMedida, RAIZ } from './trig-medida.ts';

interface Faixa { n: number; max: number[]; minNz: number[]; zeros: number; perto1: number; ambosZero: number; menosZero: number }
const faixas = new Map<string, Faixa>();

function anotar(f: string, ponto: string, args: readonly number[]): void {
  const chave = `${ponto} ${f}`;
  let e = faixas.get(chave);
  if (!e) faixas.set(chave, (e = { n: 0, max: args.map(() => 0), minNz: args.map(() => Infinity), zeros: 0, perto1: Infinity, ambosZero: 0, menosZero: 0 }));
  e.n++;
  args.forEach((a, j) => {
    const v = Math.abs(a);
    if (v > e.max[j]!) e.max[j] = v;
    if (v === 0) e.zeros++;
    else if (v < e.minNz[j]!) e.minNz[j] = v;
    if (Object.is(a, -0)) e.menosZero++;
  });
  if (args.length === 2 && args[0] === 0 && args[1] === 0) e.ambosZero++; // atan2(±0, ±0): o atan2Poli dá 0, o Math ±0 ou ±π
  if (f === 'acos' || f === 'asin') e.perto1 = Math.min(e.perto1, 1 - Math.abs(args[0]!));
}

await abrirMedida('trig-args');

// a sonda tem de existir antes de qualquer módulo reescrito carregar (as tabelas rodam no import)
const poli = await import('../../sim/trig-poli.ts');
const unaria = (f: string, real: (x: number) => number) => (ponto: string, x: number) => { anotar(f, ponto, [x]); return real(x); };
(globalThis as Record<string, unknown>).__trigSonda = {
  sin: unaria('sin', Math.sin), cos: unaria('cos', Math.cos), tan: unaria('tan', Math.tan), atan: unaria('atan', Math.atan),
  asin: unaria('asin', Math.asin), acos: unaria('acos', Math.acos),
  cosPoli: unaria('cosPoli', poli.cosPoli), senPoli: unaria('senPoli', poli.senPoli),
  atan2: (ponto: string, y: number, x: number) => { anotar('atan2', ponto, [y, x]); return Math.atan2(y, x); },
  atan2Poli: (ponto: string, y: number, x: number) => { anotar('atan2Poli', ponto, [y, x]); return poli.atan2Poli(y, x); },
  hypot: (ponto: string, ...a: number[]) => { anotar(`hypot${a.length}`, ponto, a); return Math.hypot(...a); },
};
register('./trig-args-gancho.ts', import.meta.url);

// todo import de src/ depois do register (senão escapa da sonda)
const { carregarDadosNode } = await import('../node/carregar-dados.ts');
const { rodarReplay, primeiraDivergencia } = await import('../replay.ts');
const { criarBancada, comandosDeLancamento } = await import('../bancada/duelo.ts');
type Replay = import('../replay.ts').Replay;
const dados = await carregarDadosNode(RAIZ);

const pasta = join(RAIZ, 'tests', 'replays');
const nomes = ['solo-pegasus', 'solo-ldrago', 'solo-leone', 'solo-libra', 'duelo-pegasus-ldrago', 'lab-duelo-pegasus-ldrago'];
const corridas: { nome: string; r: Replay; contato?: { manifold: boolean; warmStart: boolean } }[] = nomes.map((n) => ({
  nome: n, r: JSON.parse(readFileSync(join(pasta, `${n}.json`), 'utf8')) as Replay,
}));
corridas.push({
  nome: 'sem-manifold/duelo-pegasus-ldrago', contato: { manifold: false, warmStart: false },
  r: JSON.parse(readFileSync(join(pasta, 'sem-manifold', 'duelo-pegasus-ldrago.json'), 'utf8')) as Replay,
});

let transparente = true;
for (const { nome, r, contato } of corridas) {
  const t0 = performance.now();
  const d = primeiraDivergencia(r.hashes, rodarReplay(r, dados, contato));
  if (d) transparente = false;
  console.log(`${nome}: ${r.ticks} ticks, ${d ? `DIVERGE no tick ${d.tick}` : 'hashes iguais'} (${((performance.now() - t0) / 1000).toFixed(1)} s)`);
}
const banc = criarBancada(dados, 'bb10');
const a = 'rock-leone-145wb', b = 'flame-libra-t125es';
const extra = { beys: [a, b], estadio: 'bb10', semente: 2, ticks: 60000, comandos: comandosDeLancamento(banc, [banc.spec(a), banc.spec(b)], 2) };
rodarReplay(extra, dados);
console.log(`duelo extra ${a} × ${b} (semente 2): 60000 ticks`);
if (!transparente) console.log('ATENÇÃO: hash divergiu com a sonda; a tabela abaixo NÃO vale');

const g = (v: number) => (v === Infinity ? '—' : v.toExponential(3));
console.log('\nponto função | chamadas | |arg| máx | |arg| mín ≠ 0 | zeros (−0) [todos os args 0] | 1 − |x| mín');
for (const chave of [...faixas.keys()].sort()) {
  const e = faixas.get(chave)!;
  const max = e.max.map(g).join(' ; '), min = e.minNz.map(g).join(' ; ');
  console.log(`${chave} | ${e.n} | ${max} | ${min} | ${e.zeros} (${e.menosZero}) [${e.ambosZero}] | ${e.perto1 === Infinity ? '' : g(e.perto1)}`);
}
