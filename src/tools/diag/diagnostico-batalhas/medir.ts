// claude---(diagnostico-batalhas)
// Roda os 45 pares × sementes de uma variante (variantes.ts), em fatias (para rodar várias em paralelo), e grava uma
// linha JSON por duelo. Com DIAG_PHI=<graus>, registra antes o gancho que limita a normal bey × bey (gancho-normal.ts):
// por isso os imports de src/ são dinâmicos (depois do register).
// uso: [DIAG_PHI=10] node src/tools/diag/diagnostico-batalhas/medir.ts <variante> <fatia> <fatias> <saida.jsonl> [--teto 90] [--sementes 1,2,3] [--beys
// a,b,...]
import { appendFileSync, writeFileSync } from 'node:fs';
import { register } from 'node:module';

if (process.env.DIAG_PHI) register('./gancho-normal.ts', import.meta.url);
const { carregarDadosNode } = await import('../../node/carregar-dados.ts');
const { criarBancada } = await import('../../bancada/duelo.ts');
const { medirDuelo } = await import('./rodada.ts');
const { ajuste } = await import('./variantes.ts');
const { BEYS_PADRAO } = await import('./beys.ts');

const [variante, fatiaS, fatiasS, saida] = process.argv.slice(2) as [string, string, string, string];
const arg = (nome: string, padrao: string): string => { const i = process.argv.indexOf(nome); return i < 0 ? padrao : (process.argv[i + 1] as string); };
const teto = Number(arg('--teto', '90'));
const sementes = arg('--sementes', '1,2,3').split(',').map(Number);
const dados = await carregarDadosNode();
if (dados.erros.length) throw new Error(dados.erros.join('\n'));
const banc = criarBancada(dados);
const aj = ajuste(dados, variante);
const nome = process.env.DIAG_PHI ? `${variante}+phi${process.env.DIAG_PHI}` : variante;
const beys = arg('--beys', BEYS_PADRAO.join(',')).split(',');
const tarefas: [string, string, number][] = [];
for (let i = 0; i < beys.length; i++) for (let j = i + 1; j < beys.length; j++) for (const s of sementes) tarefas.push([beys[i]!, beys[j]!, s]);
const fatia = Number(fatiaS), fatias = Number(fatiasS);
writeFileSync(saida, '');
tarefas.forEach(([a, b, s], k) => {
  if (k % fatias !== fatia) return;
  appendFileSync(saida, JSON.stringify(medirDuelo(banc, a, b, s, nome, aj, teto)) + '\n');
});
