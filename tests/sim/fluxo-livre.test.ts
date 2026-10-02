// claude---(testes-sim)
// Portão analítico 1: corpo livre simétrico, sem gravidade nem chão.
import { describe, it, expect } from 'vitest';
import { v, dot, len, norm } from '../../src/core/vec3.ts';
import { fromAxisAngle, rotate, conj } from '../../src/core/quat.ts';
import { criarCorpo, energiaCinetica, inercia, omega, eixo } from '../../src/sim/corpo.ts';
import { fluxoLivre } from '../../src/sim/fluxo-livre.ts';
import { specTeste } from './apoio.ts';

const DT = 1 / 2000; // o passo do mundo (src/sim/mundo.ts)

function corpoBamboleando() {
  const c = criarCorpo(specTeste());
  c.q = fromAxisAngle(norm(v(1, 0, 0.3)), 0.2);
  // giro forte no eixo + uma componente transversal (bamboleio)
  c.L = inercia(c, add3(rotateY(c, -600), rotate(c.q, v(40, 0, 0))));
  return c;
}
const rotateY = (c: ReturnType<typeof criarCorpo>, w: number) => rotate(c.q, v(0, w, 0));
const add3 = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => v(a.x + b.x, a.y + b.y, a.z + b.z);

describe('rotação livre exata', () => {
  it('conserva |L| e a energia por 2 s', () => {
    const c = corpoBamboleando();
    const L0 = len(c.L), E0 = energiaCinetica(c);
    for (let i = 0; i < 4000; i++) c.q = fluxoLivre(c.q, c.L, c.spec.I1, c.spec.I3, DT);
    expect(Math.abs(len(c.L) - L0) / L0).toBeLessThan(1e-12);
    expect(Math.abs(energiaCinetica(c) - E0) / E0).toBeLessThan(1e-10);
  });

  it('no quadro do corpo, ω gira em torno do eixo a (I3 − I1)/I1 · ω3', () => {
    const c = corpoBamboleando();
    const { I1, I3 } = c.spec;
    const wc0 = rotate(conj(c.q), omega(c));
    const esperado = ((I3 - I1) / I1) * wc0.y; // rad/s, com sinal
    let angulo = 0;
    let anterior = Math.atan2(wc0.z, wc0.x);
    const passos = 200;
    for (let i = 0; i < passos; i++) {
      c.q = fluxoLivre(c.q, c.L, I1, I3, DT);
      const wc = rotate(conj(c.q), omega(c));
      const a = Math.atan2(wc.z, wc.x);
      let d = a - anterior;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      angulo += d;
      anterior = a;
    }
    // Euler (eixo Y): ω̇x = Ω·ωz e ω̇z = −Ω·ωx, com Ω = esperado; logo atan2(z, x) anda −Ω·t
    expect(Math.abs(angulo / (passos * DT) / -esperado - 1)).toBeLessThan(1e-9);
  });

  it('o eixo do corpo faz um cone em torno de L com ângulo constante', () => {
    const c = corpoBamboleando();
    const Lh = norm(c.L);
    const cos0 = dot(eixo(c), Lh);
    for (let i = 0; i < 1000; i++) c.q = fluxoLivre(c.q, c.L, c.spec.I1, c.spec.I3, DT);
    expect(dot(eixo(c), Lh)).toBeCloseTo(cos0, 12);
  });
});
