// claude---(tigela-lisa)
// Filho do medir.ts: node trabalhador.ts <fatia> <de> <sementes> <estadios,..> — imprime o JSON de Medida[] da sua fatia.
// 4 pares de referência × sementes × {física pura, Arcade} × estádios (os 4 primeiros pares da medida do arcade-batalha).
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarContexto } from '../../visao/batalha.ts';
import { medirDuelo, type Medida } from './duelo.ts';

export const PARES: readonly (readonly [string, string])[] = [
  ['storm-pegasus-105rf', 'rock-leone-145wb'], ['storm-pegasus-105rf', 'flame-libra-t125es'], ['rock-leone-145wb', 'flame-libra-t125es'],
  ['dark-wolf-df145fs', 'earth-eagle-145wd'],
];
const [fatia, de, sementes, estadios] = [Number(process.argv[2]), Number(process.argv[3]), Number(process.argv[4]), process.argv[5]!.split(',')];
const dados = await carregarDadosNode();
const jobs: [string, 'fisica' | 'arcade', string, string, number][] = [];
for (const est of estadios) for (const modo of ['fisica', 'arcade'] as const) for (const [a, b] of PARES) for (let s = 1; s <= sementes; s++) jobs.push(
  [est, modo, s % 2 === 0 ? b : a, s % 2 === 0 ? a : b, s * 7919]
);
const ctxs = new Map(estadios.map((e) => [e, criarContexto(dados, e)]));
const saida: Medida[] = [];
jobs.forEach(([est, modo, a, b, s], k) => { if (k % de === fatia) saida.push(medirDuelo(ctxs.get(est)!, modo, a, b, est, s)); });
process.stdout.write(JSON.stringify(saida));
