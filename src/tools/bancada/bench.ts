// claude---(bancada-bench)
// Bancada de duelos: N sementes do mesmo confronto, sem tela.
// uso: npm run bench -- <a> <b> [-n 200] [--estilo-a normal] [--estilo-b normal] [--teto 300]
// Imprime vitórias, finalizações (ring out, sleep out, empate, teto) e a duração (mediana, p10, p90).

import { carregarDadosNode } from '../node/carregar-dados.ts';
import { criarBancada, rodarDuelo } from './duelo.ts';
import { ESTILOS } from './lancamentos.ts';
import type { Estilo } from './lancamentos.ts';
import { DT } from '../../sim/mundo.ts';
import { carimbar, rotulo } from '../carimbo/carimbo.ts'; // claude---(infra-agentes)

const args = process.argv.slice(2);
const opcao = (nome: string, padrao: string): string => {
  const i = args.indexOf(nome);
  return i >= 0 ? (args[i + 1] as string) : padrao;
};
const dados = await carregarDadosNode();
const [a, b] = args.filter((x, i) => !x.startsWith('-') && (i === 0 || !args[i - 1]!.startsWith('-')));
if (!a || !b || !dados.beys.has(a) || !dados.beys.has(b)) {
  console.error(`uso: npm run bench -- <a> <b> [-n 200] [--estilo-a x] [--estilo-b y]\n  beys: ${[...dados.beys.keys()].join(', ')}`);
  process.exit(1);
}
const estilo = (nome: string): Estilo => {
  const e = opcao(nome, 'normal');
  if (!(e in ESTILOS)) throw new Error(`estilo '${e}' não existe: ${Object.keys(ESTILOS).join(', ')}`);
  return e as Estilo;
};
const n = Number(opcao('-n', '200'));
const banc = criarBancada(dados);
const contagem = { a: 0, b: 0, empate: 0, 'ring-out': 0, 'sleep-out': 0, teto: 0 };
const duracoes: number[] = [];
const t0 = performance.now();
for (let s = 1; s <= n; s++) {
  const d = rodarDuelo(banc, a, b, s, { estiloA: estilo('--estilo-a'), estiloB: estilo('--estilo-b'), tetoSegundos: Number(opcao('--teto', '300')) });
  if (!d.resultado) { contagem.teto++; continue; }
  const r = d.resultado;
  if (r.vencedor === 0) contagem.a++; else if (r.vencedor === 1) contagem.b++; else contagem.empate++;
  if (r.finalizacao === 'tempo') contagem.teto++; else if (r.finalizacao !== 'empate') contagem[r.finalizacao]++; // claude---(batalha-serie-relogio)
  duracoes.push(r.tick * DT);
}
duracoes.sort((x, y) => x - y);
const q = (p: number): string => (duracoes.length ? duracoes[Math.min(duracoes.length - 1, Math.floor(p * duracoes.length))]!.toFixed(1) : '—');
const pc = (k: number): string => `${k} (${((100 * k) / n).toFixed(0)}%)`;
console.log(`[medida] ${rotulo(carimbar())}`); // claude---(infra-agentes) carimbo do commit
console.log(`${a} × ${b}, ${n} sementes, ${((performance.now() - t0) / 1000).toFixed(0)} s de máquina`);
console.log(`vitórias: ${a} ${pc(contagem.a)} · ${b} ${pc(contagem.b)} · empate ${pc(contagem.empate)} · teto ${pc(contagem.teto)}`);
console.log(`finalização: ring out ${pc(contagem['ring-out'])} · sleep out ${pc(contagem['sleep-out'])}`);
console.log(`duração (s): mediana ${q(0.5)} · p10 ${q(0.1)} · p90 ${q(0.9)}`);
