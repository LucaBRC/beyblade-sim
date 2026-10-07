// claude---(firmeza-eixo) o amortecimento do arcade: o eixo vai para a direção do L, o L fica, a energia só cai
// claude---(testes-camadas) a batalha inteira (BB-10, 40 000 ticks) está em arcade-amortecimento.pesado.test.ts (L2)
import { describe, it, expect } from 'vitest';
import { regrasArcade } from '../../src/regras/arcade.ts';
import { alinhar } from '../../src/regras/arcade-estabilidade.ts';
import { criarCorpo, eixo, energiaCinetica, giro } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { fromAxisAngle } from '../../src/core/quat.ts';
import { dot, len, v } from '../../src/core/vec3.ts';
import { specTeste } from './apoio.ts';

const DT = 1 / 2000;
/** Ângulo entre o eixo e a reta do L, graus. */
const desvio = (c: Corpo): number => Math.acos(Math.min(1, Math.abs(dot(eixo(c), c.L)) / len(c.L))) * 180 / Math.PI;

/** Corpo com o eixo inclinado `graus` e o L vertical (nutação pura), girando `omega` rad/s (sinal = sentido). */
function nutando(graus: number, omega: number): Corpo {
  const c = criarCorpo(specTeste());
  c.q = fromAxisAngle(v(1, 0, 0), (graus * Math.PI) / 180);
  c.L = v(0, c.spec.I3 * omega, 0);
  c.ativo = true;
  return c;
}

describe('amortecimento: contrato', () => {
  it('validação: ≥ 0 e finito (ou null)', () => {
    expect(regrasArcade().amortecimento).toBeNull();
    for (const k of [-1, Number.NaN, Number.POSITIVE_INFINITY]) expect(() => regrasArcade({ amortecimento: k })).toThrow('amortecimento');
    expect(regrasArcade({ amortecimento: 0 }).amortecimento).toBe(0);
  });
});

// claude---(opcoes-j) a folga do eixo firme (`arcade.estabilidade.folga`) saiu, e com ela os testes dela
describe('alinhar', () => {
  for (const omega of [500, -500]) {
    it(`giro ${
      omega > 0 ? 'esquerdo' : 'direito'
    }: o L não muda, o desvio e a energia só caem até zero, e o eixo não vira`,
      () => {
      const c = nutando(3, omega), L0 = { ...c.L };
      let d = desvio(c), e = energiaCinetica(c);
      for (let i = 0; i < 400; i++) { // 0,2 s
        alinhar(c, 100, DT);
        const d1 = desvio(c), e1 = energiaCinetica(c);
        expect(d1).toBeLessThanOrEqual(d + 1e-12);
        expect(e1).toBeLessThanOrEqual(e + 1e-15);
        d = d1; e = e1;
      }
      expect(c.L).toEqual(L0);
      expect(d).toBeLessThan(0.01); // 0,2 s a 100/s: e^(−20)
      expect(Math.sign(giro(c))).toBe(Math.sign(omega));
      expect(eixo(c).y).toBeGreaterThan(0.9999); // o eixo foi para o L (vertical), não para −L
    });
  }

  it('alinhado: nada muda', () => {
    const c = nutando(0, 500), q0 = c.q;
    alinhar(c, 100, DT);
    expect(c.q).toEqual(q0);
  });
});
