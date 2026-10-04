// claude---(atributos-tipo)
// Recalcula as âncoras (mediana e escala = IQR/1,349 de cada bruto) sobre o catálogo de beys de hoje e imprime o trecho para
// colar em data/arcade.ts (grupo `atributos`). Os valores em uso ficam congelados lá: rode isto só quando o dono quiser renormalizar.
// Uso: npm run arcade:ancoras   (leve: só compila os beys)
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';
import { brutosAtributos, compilarParamsAtributos } from '../../../content/atributos-arcade.ts';
import { ancoraDe } from '../../../content/atributos-ancoras.ts';

const dados = await carregarDadosNode();
const k = compilarParamsAtributos(dados);
if (!k) throw new Error('data/arcade.ts sem o grupo atributos');
const ids = [...dados.beys.keys()].sort();
const todos = ids.map((id) => brutosAtributos(compilarBey(id, dados), k));
console.log(`catálogo de ${ids.length} beys (modo padrão de cada um)\n`);
for (const [campo, N] of [['atk', 'Atk'], ['def', 'Def'], ['sta', 'Sta']] as const) {
  const a = ancoraDe(todos.map((b) => b[campo]));
  console.log(`mediana${N}: ${a.mediana.toFixed(4)}, escala${N}: ${a.escala.toFixed(4)}   // IQR ${a.iqr.toFixed(4)}`);
}
