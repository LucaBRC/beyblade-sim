// claude---(atributos-tipo)
// Tabela dos atributos do modo Arcade de todo o elenco (data/beys, modo padrão): os brutos e ATK/DEF/STA medidos.
// claude---(opcoes-j) a coluna "hoje → tipo" saiu com a fórmula por tipo (`arcade.atributos.formulaTipo`).
// Uso: npm run arcade:elenco   (leve: só compila os beys)
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';
import { atributosDoBey, brutos, compilarParamsAtributos } from '../../../content/atributos-arcade.ts';

const dados = await carregarDadosNode();
// claude---(atributos-v3) --v3 mostra a escala nova mesmo com o padrão desligado; tuning ligado também mostra notas.
if (process.argv.includes('--v3')) dados.tuning['arcade.atributos.modelo'] = 1;
const k = compilarParamsAtributos(dados);
if (!k) throw new Error('data/arcade.ts sem o grupo atributos');
const linhas = [...dados.beys.values()].sort((a, b) => a.tipo.localeCompare(b.tipo) || a.id.localeCompare(b.id)).map((bey) => {
  const spec = compilarBey(bey.id, dados), b = brutos(spec), a = atributosDoBey(spec, bey.tipo, k);
  return `| ${bey.nome} | ${bey.tipo} | ${(spec.massa * 1000).toFixed(1)} | ${spec.ponta.forma} | ${b.agressao.toFixed(2)} | ${
    b.irregularidade.toFixed(3)
  } | ${b.borracha.toFixed(2)} | ${b.vida.toFixed(1)} | ${a.atk.toFixed(2)} | ${a.def.toFixed(2)} | ${a.sta.toFixed(2)} |`;
});
// claude---(atributos-v3)
const escala = k.modelo ? 'nota 0–10' : 'modelo 0';
console.log(
  `| bey | tipo | g | ponta | agressão | irreg. | borracha | vida (s) | ATK ${escala} | DEF ${escala} | STA ${escala} |\n`
    + '|---|---|---|---|---|---|---|---|---|---|---|'
);
console.log(linhas.join('\n'));
