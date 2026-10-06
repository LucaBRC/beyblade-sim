// claude---(coice-falso)
// Diagnóstico do coice bey × bey no manifold: de onde vem a velocidade normal de chegada (centros, giro do
// alvo, giro do penetrante), o ângulo da normal, as etiquetas do lugar e as normais de referência.
//   npm run medir -- diag:coice [--sementes 20] [--teto 30] [--pares p-l,l-l]
// Pares: p-l = Pegasus × L-Drago, l-l = Leone × Libra.

import { carregarDadosNode } from '../node/carregar-dados.ts';
import { criarBancada } from '../bancada/duelo.ts';
import { carimbar, rotulo } from '../carimbo/carimbo.ts';
import type { RegistroDuelo, ResultadoDuelo } from './coletar.ts';
import { coletarDuelo } from './coletar.ts';
import {
  CAB_ANGULO, CAB_DECOMPOSICAO, CAB_ERRO, CAB_REFERENCIAS, linhaAngulo, linhaDecomposicao, linhaErroNormal, tabelaEtiquetas, tabelaReferencias,
} from './tabelas.ts';

const PARES: Record<string, [string, string]> = {
  'p-l': ['storm-pegasus-105rf', 'meteo-l-drago-lw105lf'],
  'l-l': ['rock-leone-145wb', 'flame-libra-t125es'],
};
const args = process.argv.slice(2);
const opcao = (nome: string, padrao: string): string => {
  const i = args.indexOf(`--${nome}`);
  return i >= 0 ? (args[i + 1] as string) : padrao;
};
const n = Number(opcao('sementes', '20')), teto = Number(opcao('teto', '30'));
/** antes da saída que conta como "choques da saída", ticks (0,5 s) */
const JANELA_SAIDA = 1000;
/** ring-out rápido: sai antes disto, ticks (5 s) */
const RAPIDO = 10000;

const c = carimbar();
console.log(`[coice] ${rotulo(c)} · ${c.ramo} · ${c.quando} · sementes ${n} · teto ${teto} s`);
const dados = await carregarDadosNode();
const banc = criarBancada(dados);

for (const chave of opcao('pares', 'p-l,l-l').split(',')) {
  const [a, b] = PARES[chave]!;
  const duelos: ResultadoDuelo[] = [];
  for (let s = 1; s <= n; s++) duelos.push(coletarDuelo(banc, a, b, s, teto));
  const todos = duelos.flatMap((d) => d.registros);
  const choque = todos.filter((r) => r.primeiro);
  const saida = duelos.flatMap((d) => (d.saiu === null ? [] : d.registros.filter((r) => r.tick >= d.saiu! - JANELA_SAIDA)));
  const rapidos = duelos.filter((d) => d.saiu !== null && d.saiu < RAPIDO).flatMap((d) => d.registros);
  const recortes: [string, RegistroDuelo[]][] = [
    ['todos', todos], ['1º tick do choque', choque], ['0,5 s antes da saída', saida], ['ring-outs < 5 s', rapidos]
  ];
  const saidas = duelos.filter((d) => d.saiu !== null);
  const media = (g: (d: ResultadoDuelo) => number): string => (duelos.reduce((x, d) => x + g(d), 0) / duelos.length).toFixed(3);
  console.log(`\n## ${a} × ${b}\n`);
  console.log(`ring-outs ${saidas.length}/${n} (rápidos < 5 s: ${
    saidas.filter((d) => d.saiu! < RAPIDO).length
  }) · vy máx médio ${media((d) => d.vyMax)} m/s · ` +
    `maior ${Math.max(...duelos.map((d) => d.vyMax)).toFixed(3)} m/s · altura máx média ${(1000 * Number(media((d) => d.alturaMax))).toFixed(1)} mm · ` +
    `divergências ${duelos.reduce((x, d) => x + d.divergencias, 0)}`);
  console.log(`sementes que saíram: ${saidas.map((d) => `${d.semente}@${(d.saiu! / 2000).toFixed(2)}s`).join(' ')}\n`);
  console.log(CAB_DECOMPOSICAO);
  for (const [nome, rs] of recortes) console.log(linhaDecomposicao(nome, rs));
  console.log(`\n${CAB_ANGULO}`);
  for (const [nome, rs] of recortes) console.log(linhaAngulo(nome, rs));
  // claude---(coice-falso) os ângulos dos pontos com a normal da face de P e dos outros
  for (const [nome, rs] of recortes) console.log(linhaAngulo(`${nome}, face de P`, rs.filter((r) => r.faceDeP)));
  for (const [nome, rs] of recortes) console.log(linhaAngulo(`${nome}, normal de A`, rs.filter((r) => !r.faceDeP)));
  console.log(`\nEtiquetas (todos):\n${tabelaEtiquetas(todos)}\n\nEtiquetas (0,5 s antes da saída):\n${tabelaEtiquetas(saida)}\n`);
  console.log(CAB_REFERENCIAS);
  for (const [nome, rs] of recortes) console.log(tabelaReferencias(nome, rs));
  console.log(`\nÂngulo entre a normal usada e −(normal própria de P no ponto):\n${CAB_ERRO}`);
  for (const [nome, rs] of recortes) console.log(linhaErroNormal(nome, rs));
}
