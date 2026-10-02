// claude---(vfx)
// Medida dos níveis de impacto do VFX: 40 duelos (2 pares × 20 sementes) com o fato `contato` ligado.
// Imprime a distribuição do impulso dos choques bey × bey (N·s) e da força de contato com o estádio (N),
// com os percentis que viram os limiares de data/vfx/impactos.ts. Rodar pela fila:
//   npm run medir -- --teto-min 5 vfx:impactos
// uso direto: node src/tools/diag/impactos-vfx.ts [--segundos 90] [--sementes 20] [--cada 10]

import { resultadoDaRodada } from '../../game/placar.ts';
import type { Fato } from '../../sim/comandos.ts';
import { criarMundo, enfileirar, passo, DT } from '../../sim/mundo.ts';
import { criarBancada, comandosDeLancamento } from '../bancada/duelo.ts';
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { resumir } from './percentis.ts';
import type { Resumo } from './percentis.ts';

const args = process.argv.slice(2);
const opcao = (nome: string, padrao: number): number => {
  const i = args.indexOf(`--${nome}`);
  return i >= 0 ? Number(args[i + 1]) : padrao;
};
const TETO_S = opcao('segundos', 90);
const SEMENTES = opcao('sementes', 20);
const CADA = opcao('cada', 10);
const PARES: readonly (readonly [string, string])[] = [
  ['storm-pegasus-105rf', 'meteo-l-drago-lw105lf'],
  ['rock-leone-145wb', 'flame-libra-t125es'],
];

const banc = criarBancada(await carregarDadosNode());
const amostras = new Map<string, number[]>();
const guardar = (chave: string, x: number): void => {
  let v = amostras.get(chave);
  if (!v) amostras.set(chave, (v = []));
  v.push(x);
};

let duelos = 0, ticksTotal = 0;
for (const [a, b] of PARES) {
  for (let semente = 1; semente <= SEMENTES; semente++) {
    const specs = [banc.spec(a), banc.spec(b)] as const;
    const mundo = criarMundo({ chao: banc.chao, beys: specs, semente, materiais: banc.materiais, arena: banc.arena, fatosContato: { cada: CADA } });
    for (const c of comandosDeLancamento(banc, specs, semente)) enfileirar(mundo, c);
    const eliminacoes: Fato[] = [];
    let fim = false;
    while (mundo.tick < TETO_S / DT && !fim) {
      for (const f of passo(mundo)) {
        if (f.tipo === 'saiu' || f.tipo === 'parou') eliminacoes.push(f);
        if (f.tipo === 'choque') {
          guardar('choque bey×bey (N·s)', f.impulso);
          guardar(`choque ${[...f.materiais].sort().join('×')} (N·s)`, f.impulso);
        } else if (f.tipo === 'contato') {
          guardar(`contato ${f.par} força (N)`, f.forca);
          if (f.par !== 'bey-bey') guardar(`contato ${f.par} desliz. (m/s)`, f.deslizamento);
          if (f.par === 'ponta-chao') guardar(`ponta-chao ${f.materiais[0]} desliz. (m/s)`, f.deslizamento);
        }
      }
      if (eliminacoes.length > 0) fim = resultadoDaRodada(eliminacoes, banc.regras) !== null;
    }
    duelos++;
    ticksTotal += mundo.tick;
    console.log(`duelo ${duelos} ${a} × ${b} semente ${semente}: ${mundo.tick} ticks (${(mundo.tick * DT).toFixed(1)} s)${fim ? '' : ' [bateu no teto]'}`);
  }
}

const f = (x: number): string => (Number.isFinite(x) ? x.toPrecision(4) : '—');
const linha = (nome: string, r: Resumo): string =>
  `${nome.padEnd(40)} n=${String(r.n).padStart(6)} (${(r.n / duelos).toFixed(1)}/duelo)  min ${f(r.min)}  ` +
  Object.entries(r.p).map(([k, x]) => `${k} ${f(x)}`).join('  ') + `  max ${f(r.max)}`;
console.log(`\n${duelos} duelos, ${ticksTotal} ticks, contato a cada ${CADA} ticks\n`);
for (const nome of [...amostras.keys()].sort()) console.log(linha(nome, resumir(amostras.get(nome) as number[])));
console.log('\n--- eventos por duelo acima de cada percentil do choque bey×bey ---');
const todos = amostras.get('choque bey×bey (N·s)') ?? [];
for (const [k, x] of Object.entries(resumir(todos).p)) {
  const acima = todos.filter((y) => y >= x).length;
  console.log(`${k} = ${f(x)} N·s: ${acima} choques, 1 a cada ${(duelos / Math.max(1, acima)).toFixed(1)} duelos`);
}
console.log(JSON.stringify({ duelos, ticks: ticksTotal, cada: CADA, resumo: Object.fromEntries([...amostras].map(([k, v]) => [k, resumir(v)])) }));
