// claude---(ar-geometrico)
// Portão analítico do ar: bey livre (sem chão, sem gravidade) com só o arrasto M = c·ω^1,5.
// dω/dt = −(c/I3)·ω^1,5  ⇒  1/√ω = 1/√ω0 + c·t/(2·I3).
import { describe, it, expect } from 'vitest';
import { len, v } from '../../src/core/vec3.ts';
import { criarCorpo, inercia, omega } from '../../src/sim/corpo.ts';
import { aplicarArrasto } from '../../src/sim/contato-chao.ts';
import { DT } from '../../src/sim/mundo.ts';
import { specTeste } from './apoio.ts';

const omegaApos = (c: number, omega0: number, segundos: number): { sim: number; fechada: number } => {
  const spec = specTeste({ ar: { c } });
  const corpo = criarCorpo(spec);
  corpo.L = inercia(corpo, v(0, omega0, 0));
  for (let i = 0; i < Math.round(segundos / DT); i++) aplicarArrasto(corpo, DT);
  const fechada = 1 / (1 / Math.sqrt(omega0) + (c * segundos) / (2 * spec.I3)) ** 2;
  return { sim: len(omega(corpo)), fechada };
};

describe('arrasto do ar: M = c·ω^1,5', () => {
  it('ω(t) bate com a solução fechada (±0,5% após 1 s), com arrasto forte (ω cai a 1/4)', () => {
    const I3 = specTeste().I3;
    const { sim, fechada } = omegaApos((2 * I3) / Math.sqrt(600), 600, 1);
    expect(fechada).toBeCloseTo(150, 6); // confere o caso: 1/√ω = 2/√600
    expect(Math.abs(sim - fechada) / fechada).toBeLessThan(0.005);
  });

  it('com o c do bey real (~2,5e-9) a queda em 1 s bate com a fechada (±0,5% da queda)', () => {
    const { sim, fechada } = omegaApos(2.5e-9, 500, 1);
    const queda = 500 - fechada;
    expect(queda).toBeGreaterThan(1); // o arrasto existe de fato
    expect(Math.abs(500 - sim - queda) / queda).toBeLessThan(0.005);
  });

  it('sem passar de zero: passo grande com c enorme zera e não inverte o giro', () => {
    const corpo = criarCorpo(specTeste({ ar: { c: 1 } }));
    corpo.L = inercia(corpo, v(0, 10, 0));
    aplicarArrasto(corpo, 1);
    expect(len(corpo.L)).toBe(0);
  });

  it('c = 0 ou ω = 0 não mexe em nada', () => {
    const a = criarCorpo(specTeste({ ar: { c: 0 } }));
    a.L = inercia(a, v(0, 300, 0));
    const antes = len(a.L);
    aplicarArrasto(a, DT);
    expect(len(a.L)).toBe(antes);
    const b = criarCorpo(specTeste({ ar: { c: 1e-6 } }));
    aplicarArrasto(b, DT);
    expect(len(b.L)).toBe(0);
  });
});
