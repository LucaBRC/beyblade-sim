// claude---(diagnostico-batalhas)
// Roda os 45 pares × sementes de uma variante, em fatias (para rodar várias em paralelo), e grava uma linha JSON por duelo.
// uso: node src/tools/diag/diagnostico-batalhas/medir.ts <pura|batalha|f75> <fatia> <fatias> <saida.jsonl> [--teto 120] [--sementes 1,2,3]
import { appendFileSync, writeFileSync } from 'node:fs';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada } from '../../bancada/duelo.ts';
import { medirDuelo, type Variante } from './rodada.ts';

const [variante, fatiaS, fatiasS, saida] = process.argv.slice(2) as [Variante, string, string, string];
const arg = (nome: string, padrao: string): string => { const i = process.argv.indexOf(nome); return i < 0 ? padrao : (process.argv[i + 1] as string); };
const teto = Number(arg('--teto', '120'));
const sementes = arg('--sementes', '1,2,3').split(',').map(Number);
const dados = await carregarDadosNode();
if (dados.erros.length) throw new Error(dados.erros.join('\n'));
const banc = criarBancada(dados);
const beys = [...dados.beys.keys()].sort();
const tarefas: [string, string, number][] = [];
for (let i = 0; i < beys.length; i++) for (let j = i + 1; j < beys.length; j++) for (const s of sementes) tarefas.push([beys[i]!, beys[j]!, s]);
const fatia = Number(fatiaS), fatias = Number(fatiasS);
writeFileSync(saida, '');
tarefas.forEach(([a, b, s], k) => {
  if (k % fatias !== fatia) return;
  appendFileSync(saida, JSON.stringify(medirDuelo(dados, banc, a, b, s, variante, teto)) + '\n');
});
