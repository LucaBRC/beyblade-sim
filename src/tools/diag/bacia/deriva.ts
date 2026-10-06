// claude---(bacia-bb10)
// Bey solto, parado, girando em r0 no BB-10 (física pura, com arena e materiais): raio a cada segundo.
// ARCADE=1: com a camada arcade do bey (sem as regras do mundo). uso: node src/tools/diag/bacia/deriva.ts [bey] [r0 mm] [omega rad/s] [segundos]
import { compilarBey } from '../../../content/compilar-bey.ts';
import { compilarArcade, comArcade } from '../../../content/compilar-arcade.ts';
import { criarMundo, enfileirar, passo, DT } from '../../../sim/mundo.ts';
import { criarContexto } from '../../visao/batalha.ts';
import { carregarDadosNode } from '../../node/carregar-dados.ts';

const [bey = 'rock-leone-145wb', r0 = '60', omega = '300', seg = '20'] = process.argv.slice(2);
const dados = await carregarDadosNode();
// teste da faixa
if (process.env.BACIA_D) Object.assign(
  dados.tuning as object,
  { 'estadios.bb10.bacia.profundidade': Number(process.env.BACIA_D) / 1000, 'estadios.bb10.bacia.raio': Number(process.env.BACIA_R ?? 110) / 1000 }
);
const ctx = criarContexto(dados);
const m = criarMundo(
  {
    chao: ctx.chao, beys: [process.env.ARCADE ? comArcade(compilarBey(bey, dados), compilarArcade(dados)) : compilarBey(bey, dados)], semente: 1,
    materiais: ctx.materiais, arena: ctx.arena
  }
);
enfileirar(
  m,
  { tick: 0, tipo: 'lancar', corpo: 0, params: { x: Number(r0) / 1000, z: 0, inclinacao: 0, direcao: 0, velocidade: 0, omega: Number(omega), alturaQueda: 0 } }
);
const c = m.corpos[0]!;
for (let t = 1; t <= Number(seg) / DT; t++) {
  passo(m);
  if (t % Math.round(1 / DT) === 0) console.log(
    `t ${(t * DT).toFixed(0)} s  r ${(Math.hypot(c.p.x, c.p.z) * 1000).toFixed(2)} mm  L.y ${c.L.y.toExponential(2)}  ativo ${c.ativo}`
  );
}
