// claude---(restituicao-velocidade)
// Restituição que cai com a velocidade do impacto: acima da velocidade de escoamento vY, o choque
// deforma plasticamente e e(v) = e0·(vY/v)^(1/4) (Johnson 1985, Contact Mechanics, §11.4). Abaixo, e0.
import { describe, it, expect } from 'vitest';
import { v, UP, sub } from '../../src/core/vec3.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import { resolverContatos } from '../../src/sim/impulsos.ts';
import { DT } from '../../src/sim/mundo.ts';
import { specTeste } from './apoio.ts';

/** Bey em pé descendo a `vel` m/s, encostando no chão bem embaixo do centro de massa. */
function quique(vel: number, escoamento?: number): number {
  const c = criarCorpo(specTeste());
  c.v = v(0, -vel, 0);
  resolverContatos([{
    a: c, b: null, ponto: sub(c.p, v(0, c.spec.l, 0)), normal: UP, profundidade: 0,
    atrito: 0, restituicao: 0.5, raioGiro: 0, ...(escoamento === undefined ? {} : { escoamento }),
  }], DT);
  return c.v.y;
}

describe('restituição × velocidade do impacto', () => {
  it('sem escoamento, e constante', () => {
    expect(quique(1)).toBeCloseTo(0.5, 12);
    expect(quique(3)).toBeCloseTo(1.5, 12);
  });

  it('acima de vY, e = e0·(vY/v)^(1/4); abaixo, e0', () => {
    expect(quique(1, 0.1)).toBeCloseTo(0.5 * 0.1 ** 0.25, 12);
    expect(quique(3, 0.1)).toBeCloseTo(3 * 0.5 * (0.1 / 3) ** 0.25, 12);
    expect(quique(0.08, 0.1)).toBeCloseTo(0.04, 12);
  });
});
