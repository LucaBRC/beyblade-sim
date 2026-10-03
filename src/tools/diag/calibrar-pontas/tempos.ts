// claude---(calibrar-pontas)
// Tempo girando sozinho dos beys no tuning atual (3 sementes, lançamento normal), com o mesmo executor do calibrador.
// uso: node src/tools/diag/calibrar-pontas/tempos.ts [bey ...]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { ALVOS, SEMENTES, TETO_SOLO } from '../../calibrar/alvos.ts';
import { executarTarefa } from '../../calibrar/tarefa.ts';
import { DT } from '../../../sim/mundo.ts';

const dados = await carregarDadosNode();
if (dados.erros.length) throw new Error(dados.erros.join('\n'));
const pedidos = process.argv.slice(2);
const beys = [...new Set(ALVOS.map((a) => a.bey))].filter((b) => !pedidos.length || pedidos.includes(b));
for (const bey of beys) {
  const fins = SEMENTES.map((semente) => executarTarefa(dados, { bey, semente, tuning: dados.tuning, tetoSegundos: TETO_SOLO }));
  const media = fins.reduce((a, f) => a + f.ticks * DT, 0) / fins.length;
  const txt = fins.map((f) => `${f.fim ? (f.fim.tipo === 'parou' ? f.fim.motivo : f.fim.tipo) : 'teto'} ${(f.ticks * DT).toFixed(0)}s`).join(' · ');
  console.log(`${bey}: média ${media.toFixed(1)} s (${txt})`);
}
