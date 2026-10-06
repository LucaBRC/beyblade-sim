// claude---(diagnostico-batalhas)
// A rodada COMO A TELA RODA: novaRodada + avancar de src/tools/visao/batalha.ts (camada arcade compilada, atributos,
// força do lançador, relógio da partida e, com CPU, os golpes dos dois lados), medida pelo Coletor. Grava uma linha JSON
// por duelo, em fatias, como o medir.ts. Com DIAG_PHI, o gancho da normal (gancho-normal.ts) vale aqui também.
// uso: [DIAG_PHI=10] node src/tools/diag/diagnostico-batalhas/tela.ts <tela|tela-cpu> <fatia> <fatias> <saida.jsonl> [--teto 120] [--sementes 1,2,3] [--beys
// a,b,...] [--tuning '{"k":v}'] [--nome rótulo]
import { appendFileSync, writeFileSync } from 'node:fs';
import { register } from 'node:module';

if (process.env.DIAG_PHI) register('./gancho-normal.ts', import.meta.url);
const { carregarDadosNode } = await import('../../node/carregar-dados.ts');
const { criarContexto, novaRodada, avancar } = await import('../../visao/batalha.ts');
const { DT } = await import('../../../sim/mundo.ts');
const { Coletor, comoAcabou } = await import('./metricas.ts');
const { BEYS_PADRAO } = await import('./beys.ts');

const [variante, fatiaS, fatiasS, saida] = process.argv.slice(2) as [string, string, string, string];
const arg = (nome: string, padrao: string): string => { const i = process.argv.indexOf(nome); return i < 0 ? padrao : (process.argv[i + 1] as string); };
const teto = Math.round(Number(arg('--teto', '120')) / DT);
const sementes = arg('--sementes', '1,2,3').split(',').map(Number);
const lidos = await carregarDadosNode();
if (lidos.erros.length) throw new Error(lidos.erros.join('\n'));
// --tuning '{"chave": valor}': chaves de tuning por cima das de data/tuning, só em memória (toggles em teste)
const extra = JSON.parse(arg('--tuning', '{}')) as Record<string, number>;
const dados = { ...lidos, tuning: { ...lidos.tuning, ...extra } };
const ctx = criarContexto(dados);
const beys = arg('--beys', BEYS_PADRAO.join(',')).split(',');
const cpu = variante === 'tela-cpu' ? ([true, true] as const) : undefined;
const rotulo = arg('--nome', variante);
const nome = process.env.DIAG_PHI ? `${rotulo}+phi${process.env.DIAG_PHI}` : rotulo;
const tarefas: [string, string, number][] = [];
for (let i = 0; i < beys.length; i++) for (let j = i + 1; j < beys.length; j++) for (const s of sementes) tarefas.push([beys[i]!, beys[j]!, s]);
const fatia = Number(fatiaS), fatias = Number(fatiasS);
writeFileSync(saida, '');
tarefas.forEach(([a, b, s], k) => {
  if (k % fatias !== fatia) return;
  // tela-cpu: a CPU joga os dois lados com a Investida (o padrão do jogo não tem golpe: controles.investida.ligado = 0), como diag/arcade-batalha
  const r = cpu ? novaRodada(ctx, a, b, s, undefined, [], undefined, cpu, true, { investida: true, cpu: true }) : novaRodada(ctx, a, b, s);
  const col = new Coletor();
  while (!r.resultado && r.mundo.tick < teto) { avancar(r, ctx); col.observar(r.mundo, r.ultimos); }
  const res = r.resultado;
  const base = { a, b, semente: s, variante: nome, fim: res ? res.tick * DT : null, como: 'teto', perdedor: null as number | null };
  if (res) {
    base.como = comoAcabou(r.fatos, res.tick, res.finalizacao === 'empate'); base.perdedor = res.vencedor === null ? null : res.vencedor === 0 ? 1 : 0;
  }
  appendFileSync(saida, JSON.stringify(col.fechar(r.mundo, base)) + '\n');
});
