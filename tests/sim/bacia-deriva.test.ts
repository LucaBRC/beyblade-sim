// claude---(bacia-bb10)
// Um bey solto, parado e girando no meio da tigela do BB-10 tem de escorregar para o centro. Antes da bacia o centro era
// um disco plano e o Rock Leone ficava em r = 60,00 mm para sempre (medido: 30 s sem sair do lugar).
import { describe, it, expect } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { criarMundo, enfileirar, passo, DT } from '../../src/sim/mundo.ts';
import { criarContexto } from '../../src/tools/visao/batalha.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const dados = await carregarDadosNode();
const ctx = criarContexto(dados);
// 20 s: na ponta rasa da faixa (D 1,5 mm, R 120 mm) o bey ainda está a ~20 mm aos 12 s e a ~8,5 mm aos 20 s
const SEGUNDOS = 20, JANELA = 2; // s

describe('bacia do BB-10: deriva para o centro', () => {
  it(`Rock Leone 145WB parado a 300 rad/s em r = 60 mm: nos últimos ${JANELA} s de ${SEGUNDOS} s, r < 20 mm`, () => {
    const m = criarMundo({ chao: ctx.chao, beys: [compilarBey('rock-leone-145wb', dados)], semente: 1, materiais: ctx.materiais, arena: ctx.arena });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { x: 0.06, z: 0, inclinacao: 0, direcao: 0, velocidade: 0, omega: 300, alturaQueda: 0 } });
    const c = m.corpos[0]!;
    let rMax = 0;
    for (let t = 1; t <= SEGUNDOS / DT; t++) {
      passo(m);
      if (t * DT > SEGUNDOS - JANELA) rMax = Math.max(rMax, Math.hypot(c.p.x, c.p.z));
    }
    console.log(`[bacia] r máximo nos últimos ${JANELA} s: ${(rMax * 1000).toFixed(2)} mm (ativo ${c.ativo})`);
    expect(c.ativo).toBe(true);
    expect(rMax).toBeLessThan(0.02);
  });
});
