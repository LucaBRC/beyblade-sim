// claude---(atributos-tipo)
// Tabela dos atributos do modo Arcade de todo o elenco (data/beys, modo padrão): os brutos e ATK/DEF/STA medidos pela fórmula de hoje (formulaTipo 0) → pela fórmula por tipo (formulaTipo 1).
// Uso: npm run arcade:elenco   (leve: só compila os beys)
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';
import { atributosDoBey, brutos, compilarParamsAtributos } from '../../../content/atributos-arcade.ts';

const dados = await carregarDadosNode();
const k = compilarParamsAtributos({ ...dados, tuning: { ...dados.tuning, 'arcade.atributos.formulaTipo': 0 } });
const k1 = compilarParamsAtributos({ ...dados, tuning: { ...dados.tuning, 'arcade.atributos.formulaTipo': 1 } });
if (!k || !k1) throw new Error('data/arcade.ts sem o grupo atributos');
const linhas = [...dados.beys.values()].sort((a, b) => a.tipo.localeCompare(b.tipo) || a.id.localeCompare(b.id)).map((bey) => {
  const spec = compilarBey(bey.id, dados), b = brutos(spec), a = atributosDoBey(spec, bey.tipo, k), n = atributosDoBey(spec, bey.tipo, k1), d = (x: number, y: number): string => `${x.toFixed(2)} → **${y.toFixed(2)}**`;
  return `| ${bey.nome} | ${bey.tipo} | ${(spec.massa * 1000).toFixed(1)} | ${spec.ponta.forma} | ${b.agressao.toFixed(2)} | ${b.irregularidade.toFixed(3)} | ${b.borracha.toFixed(2)} | ${b.vida.toFixed(1)} | ${d(a.atk, n.atk)} | ${d(a.def, n.def)} | ${d(a.sta, n.sta)} |`;
});
console.log('| bey | tipo | g | ponta | agressão | irreg. | borracha | vida (s) | ATK hoje → tipo | DEF hoje → tipo | STA hoje → tipo |\n|---|---|---|---|---|---|---|---|---|---|---|');
console.log(linhas.join('\n'));
