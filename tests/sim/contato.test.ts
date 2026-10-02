// claude---(testes-sim)
// Portão analítico 2: a força normal sai dos impulsos e, parado em pé, vale m·g.
import { describe, it, expect } from 'vitest';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { giro } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo, DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import { specTeste, lancamentoParado } from './apoio.ts';
import type { BeySpec } from '../../src/sim/bey-spec.ts';

function rodarEmPe(spec: BeySpec, segundos: number) {
  const m = criarMundo({ chao: criarChaoPlano(), beys: [spec], semente: 1 });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamentoParado(600) });
  const N: number[] = [];
  const w: number[] = [];
  const c = m.corpos[0]!;
  for (let i = 0; i < segundos / DT; i++) {
    passo(m);
    N.push(c.contato ? c.contato.N : 0);
    w.push(giro(c));
  }
  return { N, w, c };
}
const media = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;

describe('força normal', () => {
  it('pião em pé na ponta afiada: N médio = m·g (±1%) nos últimos 100 ms', () => {
    const spec = specTeste();
    const { N } = rodarEmPe(spec, 1);
    const mg = spec.massa * GRAVIDADE;
    expect(Math.abs(media(N.slice(-200)) / mg - 1)).toBeLessThan(0.01);
  });

  it('o mesmo na ponta flat', () => {
    const spec = specTeste({ ponta: { forma: 'flat', raio: 0.003 } });
    const { N } = rodarEmPe(spec, 1);
    expect(Math.abs(media(N.slice(-200)) / (spec.massa * GRAVIDADE) - 1)).toBeLessThan(0.01);
  });

  it('flat em pé perde giro a μ·N·(2/3)·a / I3 (±2%)', () => {
    const spec = specTeste({ ponta: { forma: 'flat', raio: 0.003, atrito: 0.3 } });
    const { w } = rodarEmPe(spec, 1);
    const esperado = (0.3 * spec.massa * GRAVIDADE * (2 / 3) * 0.003) / spec.I3; // rad/s²
    const medido = (Math.abs(w[999]!) - Math.abs(w[1999]!)) / (1000 * DT);
    expect(Math.abs(medido / esperado - 1)).toBeLessThan(0.02);
  });

  it('o bey fica em cima do chão (penetração ≤ 0,05 mm) e não quica', () => {
    const { c } = rodarEmPe(specTeste({ ponta: { forma: 'bola', raio: 0.004 } }), 0.5);
    const fundo = c.p.y - c.spec.l;
    expect(fundo).toBeGreaterThan(-0.00005);
    expect(Math.abs(c.v.y)).toBeLessThan(1e-3);
  });
});
