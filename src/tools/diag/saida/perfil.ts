// claude---(diag-saida)
// Perfil do estádio: altura e inclinação do chão por raio, em alguns ângulos (paredes e saídas).
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada } from '../../bancada/duelo.ts';
import { compilarEstadio } from '../../../content/compilar-estadio.ts';
const dados = await carregarDadosNode();
const banc = criarBancada(dados);
const g = compilarEstadio('bb10', dados);
console.log('grade n', g.n, 'passo mm', g.passo * 1000, 'origem', g.origem);
for (const angG of [0, 33.75, 90, 146, 200, 270]) {
  const a = angG * Math.PI / 180;
  const linha: string[] = [];
  for (let r = 0; r <= 0.195; r += 0.005) {
    const x = r * Math.cos(a), z = r * Math.sin(a);
    const h = banc.chao.altura(x, z), n = banc.chao.normal(x, z);
    const incl = Math.acos(n.y) * 180 / Math.PI;
    linha.push(`${(r * 1000).toFixed(0)}:${(h * 1000).toFixed(1)}/${incl.toFixed(0)}`);
  }
  console.log(`ang ${angG}: ` + linha.join(' '));
}
