// claude---(g4-defesa)
// Filho do medir.ts: node trabalhador.ts <fatia> <de> <arquivo-de-jobs.json> — imprime JSON { duelos, cpuS } da sua fatia.
// Cada job: { variante, defesa, stamina, semente }. Semente par: a stamina no lado 0; ímpar: a defesa (lados trocados).
import { readFileSync } from 'node:fs';
import type { Contexto } from '../../visao/batalha.ts';
import { criarContexto } from '../../visao/batalha.ts';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { duelar, type Duelo } from './duelo.ts';
import { BASE_EXE, VARIANTES, transformarDe, type Papel } from './variantes.ts';

export interface Job { readonly variante: string; readonly defesa: string; readonly stamina: string; readonly semente: number; readonly teto: number }
export interface DueloG4 extends Duelo { readonly variante: string; readonly defesa: string; readonly stamina: string }

const [fatia, de, arquivo] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4]!];
const jobs = JSON.parse(readFileSync(arquivo, 'utf8')) as Job[];
const dados = await carregarDadosNode();
Object.assign(dados.tuning, BASE_EXE);
const ctxs = new Map<string, Contexto>();
const saida: DueloG4[] = [];
let cpuS = 0;
jobs.forEach((j, k) => {
  if (k % de !== fatia) return;
  const v = VARIANTES.find((x) => x.id === j.variante);
  if (!v) throw new Error(`variante ${j.variante}?`);
  const salvo = Object.fromEntries(Object.keys(v.tuning).map((c) => [c, dados.tuning[c]])) as Record<string, number | undefined>;
  Object.assign(dados.tuning, v.tuning);
  if (!ctxs.has(v.id)) ctxs.set(v.id, criarContexto(dados, 'bb10'));
  const sFirst = j.semente % 2 === 0;
  const ids: [string, string] = sFirst ? [j.stamina, j.defesa] : [j.defesa, j.stamina];
  const papeis: [Papel, Papel] = sFirst ? ['S', 'D'] : ['D', 'S'];
  const t = transformarDe(v, ids, papeis);
  const d = duelar(ctxs.get(v.id)!, ids, j.semente, { ...v.opcoes, ...(t ? { transformar: t } : {}) }, j.teto);
  cpuS += d.cpuS;
  saida.push({ ...d, variante: v.id, defesa: j.defesa, stamina: j.stamina });
  for (const [c, x] of Object.entries(salvo)) { if (x === undefined) delete dados.tuning[c]; else dados.tuning[c] = x; }
});
process.stdout.write(JSON.stringify({ duelos: saida, cpuS }));
