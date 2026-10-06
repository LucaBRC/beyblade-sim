// claude---(arena-lab)
// Teste-referência 2: órbita numa tigela (cone) de α conhecido. Partícula sem atrito: v² = g·tan α·r.
// Ponta lisa: a normal na ponta faz o eixo precessar em torno da normal do cone (a inclinação oscila entre
// 0 e ~α, período de ~3 s a 600 rad/s), e o raio do centro oscila junto, alguns mm (medido: até 4,5 mm no
// sintético). Não tenho conta fechada para essa amplitude (precessão e órbita acopladas), então o raio não tem
// assert próprio: a lei v = √(g·tan α·r) é conferida com o r medido em cada janela, e vale em todas.
// Storm Pegasus de verdade: a borracha girando contra o
// chão empurra o bey (o desvio é do atrito da ponta: com o atrito zerado, o mesmo bey volta à fórmula).
import { describe, it, expect } from 'vitest';
import type { BeySpec } from '../../src/sim/bey-spec.ts';
import { enfileirar, passo, DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarMateriais } from '../../src/content/compilar-materiais.ts';
import { grau, mundoLab, parametrosLab, specCentrado } from './apoio-lab.ts';

const dados = await carregarDadosNode();
const materiais = compilarMateriais(dados);
const ALFA = 10 * grau, R0 = 0.15;
const V0 = Math.sqrt(GRAVIDADE * Math.tan(ALFA) * R0);
const pegasus = compilarBey('storm-pegasus-105rf', dados);
const semAtrito: BeySpec = { ...pegasus, ponta: { ...pegasus.ponta, atrito: 0 } };

/** Lança tangente no raio R0 com a velocidade da órbita da partícula; devolve raio e velocidade médios em cada janela de 0,5 s. */
function orbitar(spec: BeySpec, segundos: number): { r: number; v: number }[] {
  const m = mundoLab(parametrosLab({ alfa: ALFA, parede: null }), [spec], materiais);
  enfileirar(
    m, { tick: 0, tipo: 'lancar', corpo: 0, params: { x: R0, z: 0, inclinacao: 0, direcao: Math.PI / 2, velocidade: V0, omega: 600, alturaQueda: 0 } }
  );
  const c = m.corpos[0]!;
  const janelas: { r: number; v: number }[] = [];
  let sr = 0, sv = 0, n = 0;
  for (let t = 1; t <= segundos / DT; t++) {
    passo(m);
    if (!c.ativo) break;
    sr += Math.hypot(c.p.x, c.p.z); sv += Math.hypot(c.v.x, c.v.z); n++;
    if (t % (0.5 / DT) === 0) { janelas.push({ r: sr / n, v: sv / n }); sr = 0; sv = 0; n = 0; }
  }
  return janelas;
}

describe('teste-referência 2: órbita na tigela', () => {
  it.each(
    [['sintético', specCentrado()], ['Storm Pegasus sem atrito na ponta', semAtrito]] as const
  )('%s: v = √(g·tan α·r) em cada janela de 0,5 s, por 3 s (±1%)',
    (nome, spec) => {
    const j = orbitar(spec, 3);
    expect(j).toHaveLength(6);
    for (const { r, v } of j) {
      const previsto = Math.sqrt(GRAVIDADE * Math.tan(ALFA) * r);
      console.log(
        `[órbita ${nome}] r ${(r * 1000).toFixed(2)} mm · v ${v.toFixed(4)} m/s · √(g·tanα·r) ${previsto.toFixed(4)} · desvio ${
          ((v / previsto - 1) * 100).toFixed(3)
        }%`
      );
      expect(Math.abs(v / previsto - 1)).toBeLessThan(0.01);
    }
  });

  it('Storm Pegasus de verdade (borracha): relato do desvio, causado pelo atrito da ponta', () => {
    const j = orbitar(pegasus, 2);
    for (const { r, v } of j) {
      const previsto = Math.sqrt(GRAVIDADE * Math.tan(ALFA) * r);
      console.log(
        `[órbita Pegasus] r ${(r * 1000).toFixed(2)} mm · v ${v.toFixed(4)} m/s · √(g·tanα·r) ${previsto.toFixed(4)} · desvio ${
          ((v / previsto - 1) * 100).toFixed(2)
        }%`
      );
    }
    expect(j.length).toBeGreaterThan(0);
  });
});
