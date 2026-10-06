// claude---(f6-baixos)
// fisica.arSoNoEixo: o arrasto do ar age só na componente de L ao longo do eixo (o giro); a transversal não decai.
// Desligado (spec sem a chave), o arrasto escala o L inteiro por (1 − dt·c·√|ω|/I3): o de hoje.
import { describe, it, expect } from 'vitest';
import { dot, len, scale, sub, v } from '../../src/core/vec3.ts';
import { fromAxisAngle } from '../../src/core/quat.ts';
import { criarCorpo, eixo, omega } from '../../src/sim/corpo.ts';
import { aplicarArrasto } from '../../src/sim/contato-chao.ts';
import { DT } from '../../src/sim/mundo.ts';
import { specTeste } from './apoio.ts';

const C = 1e-6; // forte o bastante para a queda em um tick ser visível
const AXIAL = 4e-3, TRANSVERSAL = 1e-3; // kg·m²/s; L = AXIAL·u + TRANSVERSAL·(0,0,1)

function inclinado(ligado: boolean) {
  const c = criarCorpo(specTeste({ ar: { c: C }, ...(ligado ? { arSoNoEixo: true as const } : {}) }));
  c.q = fromAxisAngle(v(0, 0, 1), 0.3); // eixo no plano xy, inclinado: (0,0,1) é perpendicular a ele
  const u = eixo(c);
  c.L = v(AXIAL * u.x, AXIAL * u.y, AXIAL * u.z + TRANSVERSAL);
  return { c, u };
}

describe('arrasto do ar só no eixo (fisica.arSoNoEixo)', () => {
  it('ligado: a transversal de L não decai e a axial cai como hoje', () => {
    const { c, u } = inclinado(true);
    const { c: ref } = inclinado(false);
    const f = 1 - (DT * C * Math.sqrt(len(omega(c)))) / c.spec.I3;
    expect(f).toBeLessThan(0.999); // o arrasto existe de fato
    aplicarArrasto(c, DT);
    aplicarArrasto(ref, DT);
    const axial = dot(c.L, u);
    const transversal = sub(c.L, scale(u, axial));
    expect(Math.abs(axial / AXIAL - f)).toBeLessThan(1e-12);
    expect(Math.abs(transversal.z / TRANSVERSAL - 1)).toBeLessThan(1e-12);
    expect(Math.abs(transversal.x) + Math.abs(transversal.y)).toBeLessThan(1e-15);
    // desligado, o L inteiro cai por f: a axial é a mesma de hoje e a transversal cai (o que o toggle conserta)
    expect(Math.abs(dot(ref.L, u) / AXIAL - f)).toBeLessThan(1e-12);
    expect(Math.abs(ref.L.z / (AXIAL * u.z + TRANSVERSAL) - f)).toBeLessThan(1e-12);
  });

  it('desligado: o L inteiro escalado por f, igual ao de antes (replays intactos)', () => {
    const { c } = inclinado(false);
    const antes = c.L;
    const f = 1 - (DT * C * Math.sqrt(len(omega(c)))) / c.spec.I3;
    aplicarArrasto(c, DT);
    expect(c.L).toEqual(scale(antes, f));
  });

  it('ligado e sem transversal (pião em pé): igual ao desligado', () => {
    const a = criarCorpo(specTeste({ ar: { c: C }, arSoNoEixo: true }));
    const b = criarCorpo(specTeste({ ar: { c: C } }));
    for (const c of [a, b]) c.L = v(0, 5e-3, 0);
    aplicarArrasto(a, DT);
    aplicarArrasto(b, DT);
    expect(Math.abs(a.L.y / b.L.y - 1)).toBeLessThan(1e-15);
    expect(a.L.x).toBe(0);
  });
});
