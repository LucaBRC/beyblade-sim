// claude---(contensou)
// Atrito acoplado deslizar + girar (Contensou; Leine & Glocker 2003, Eur. J. Mech. A, eq. 2.13–2.14 e
// 3.17–3.18). u = |v| / (|ω|·a). A referência é a integral do Coulomb distribuído no disco de contato,
// feita aqui numa grade polar (Hertz com r = sen φ, para tirar a singularidade da borda).
import { describe, it, expect } from 'vitest';
import { v, dot, UP } from '../../src/core/vec3.ts';
import { fromAxisAngle } from '../../src/core/quat.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { criarCorpo, inercia, omega } from '../../src/sim/corpo.ts';
import { contatoDaPonta } from '../../src/sim/contato-chao.ts';
import { fatoresContensou, GIRO_PURO } from '../../src/sim/contensou.ts';
import type { Pressao } from '../../src/sim/contensou.ts';
import { resolverContatos } from '../../src/sim/impulsos.ts';
import { DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import { MODELOS } from '../../src/sim/tips/index.ts';
import type { FormaPonta } from '../../src/sim/bey-spec.ts';
import { specTeste } from './apoio.ts';

/** [F̂, M̂] pela integral: disco de raio 1 girando a ω = 1 em torno do centro, que desliza a u em +x. */
function integral(pressao: Pressao, u: number, nr = 300, nt = 600): [number, number] {
  const hertz = pressao === 'hertz';
  const hr = (hertz ? Math.PI / 2 : 1) / nr, ht = (2 * Math.PI) / nt; // nt par: grade simétrica em x e em y
  let P = 0, F = 0, M = 0;
  for (let i = 0; i < nr; i++) {
    const q = (i + 0.5) * hr, r = hertz ? Math.sin(q) : q;
    const peso = hertz ? Math.cos(q) * Math.cos(q) * r * hr : r * hr; // p(r)·r·dr
    for (let j = 0; j < nt; j++) {
      const t = (j + 0.5) * ht, x = r * Math.cos(t), y = r * Math.sin(t);
      const sx = u - y, s = Math.sqrt(sx * sx + x * x); // deslizamento no ponto: (u − y, x)
      P += peso; F += (peso * sx) / s; M += (peso * (x * x + y * y - u * y)) / s;
    }
  }
  return [F / P, M / P];
}

const fatores = (pressao: Pressao, u: number) => fatoresContensou(pressao, u, 1);
const US = [0, 0.1, 0.5, 1, 2, 10, 100];

describe('Contensou: F̂ e M̂ contra a integral do Coulomb distribuído', () => {
  it('a grade da referência converge (dobrar a grade muda < 0,01%)', () => {
    for (const p of ['uniforme', 'hertz'] as const) for (const u of [0.5, 1, 100]) {
      const [f1, m1] = integral(p, u), [f2, m2] = integral(p, u, 600, 1200);
      expect(Math.abs(f1 / f2 - 1)).toBeLessThan(1e-4);
      expect(Math.abs(m1 / m2 - 1)).toBeLessThan(1e-4);
    }
  });

  for (const p of ['uniforme', 'hertz'] as const) {
    it(`${p}: erro ≤ 1% em u ∈ {${US.join('; ')}}`, () => {
      for (const u of US) {
        const [F, M] = integral(p, u);
        const f = fatores(p, u);
        if (u === 0) expect(f.forca).toBe(0); // só girando: nenhuma força
        else expect(Math.abs(f.forca / F - 1)).toBeLessThan(0.01);
        expect(Math.abs(f.giro / M - 1)).toBeLessThan(0.01);
      }
    });

    it(`${p}: contínuo em u = 1 (salto < 0,1%) e os casos-limite exatos`, () => {
      const abaixo = fatores(p, 1), acima = fatoresContensou(p, 1 + 1e-12, 1);
      expect(Math.abs(acima.forca / abaixo.forca - 1)).toBeLessThan(1e-3);
      expect(Math.abs(acima.giro / abaixo.giro - 1)).toBeLessThan(1e-3);
      expect(fatores(p, 0)).toEqual({ forca: 0, giro: GIRO_PURO[p] });
      expect(fatoresContensou(p, 1, 0)).toEqual({ forca: 1, giro: 0 }); // só desliza (ou a = 0)
      expect(fatoresContensou(p, 0, 0)).toEqual({ forca: 1, giro: GIRO_PURO[p] }); // parado: Coulomb puro
    });
  }

  it('M̂ só girando: 2/3 (uniforme) e 3π/16 (Hertz)', () => {
    expect(GIRO_PURO.uniforme).toBe(2 / 3);
    expect(GIRO_PURO.hertz).toBeCloseTo((3 * Math.PI) / 16, 15);
  });
});

/** Bey em pé, com a ponta 1 µm dentro do chão (abaixo da folga: alvo 0), gravidade já aplicada. */
function emPe(forma: FormaPonta, raio: number, atrito: number, vx: number, w: number) {
  const c = criarCorpo(specTeste({ ponta: { forma, raio, atrito, raioGiro: 0.0002 } }));
  c.p = v(0, c.spec.l - 1e-6, 0);
  c.v = v(vx, -GRAVIDADE * DT, 0);
  c.L = inercia(c, v(0, w, 0));
  return c;
}

describe('Contensou no laço de impulsos', () => {
  it('a ponta devolve o raio do contato e a pressão; o raio de giro sai deles', () => {
    const k = MODELOS.flat.contato(emPe('flat', 0.003, 0.3, 0, 0), criarChaoPlano())!;
    expect(k.raioContato).toBe(0.003);
    expect(k.pressao).toBe('uniforme');
    expect(k.raioGiro).toBeCloseTo((2 / 3) * 0.003, 15);
    const deitado = emPe('flat', 0.003, 0.3, 0, 0);
    deitado.q = fromAxisAngle(v(0, 0, 1), 0.2);
    const kb = MODELOS.flat.contato(deitado, criarChaoPlano(0.001))!;
    expect(kb.raioContato).toBeCloseTo(0.0002 / (2 / 3), 15); // borda: a = raioGiro/(2/3)
    const kh = MODELOS.bola.contato(emPe('bola', 0.004, 0.3, 0, 0), criarChaoPlano())!;
    expect(kh.pressao).toBe('hertz');
    expect(kh.raioContato).toBeCloseTo(0.0002 / ((3 * Math.PI) / 16), 15);
    expect(kh.raioGiro).toBeCloseTo(0.0002, 15);
  });

  it('só girando (u → 0): a força tangente some', () => {
    // v = 1 µm/s, ωa = 1,5 m/s: Coulomb puro pararia o deslizamento no tick; Contensou tira só μ·g·dt·F̂
    const c = emPe('flat', 0.003, 0.3, 1e-6, 500);
    resolverContatos([contatoDaPonta(c, criarChaoPlano())!], DT);
    expect(c.v.x).toBeGreaterThan(0.999e-6);
    const parado = emPe('flat', 0.003, 0.3, 0, 500);
    resolverContatos([contatoDaPonta(parado, criarChaoPlano())!], DT);
    expect(Math.abs(parado.v.x) + Math.abs(parado.v.z)).toBe(0);
  });

  it('só deslizando (u → ∞): o torque de giro some', () => {
    // ω = 0,01 rad/s, v = 0,5 m/s: Coulomb puro pararia o giro no tick; Contensou quase não mexe
    const c = emPe('flat', 0.003, 0.3, 0.5, 0.01);
    resolverContatos([contatoDaPonta(c, criarChaoPlano())!], DT);
    expect(dot(omega(c), UP)).toBeGreaterThan(0.0099);
  });

  it('flat de 3 mm a 500 rad/s deslizando a 0,5 m/s: desacelera a μ·g·F̂(u) no primeiro tick (±2%)', () => {
    const mu = 0.3, u = 0.5 / (500 * 0.003);
    const c = emPe('flat', 0.003, mu, 0.5, 500);
    resolverContatos([contatoDaPonta(c, criarChaoPlano())!], DT);
    const medido = (0.5 - c.v.x) / DT;
    const esperado = mu * GRAVIDADE * integral('uniforme', u)[0];
    expect(Math.abs(medido / esperado - 1)).toBeLessThan(0.02);
    expect(medido).toBeLessThan(0.5 * mu * GRAVIDADE); // e bem abaixo do Coulomb puro (F̂ ≈ 0,33)
  });
});
