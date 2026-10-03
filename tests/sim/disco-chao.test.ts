// claude---(disco-chao)
// Ponta plana contra o chão de verdade: no plano e na rampa lisa, o mesmo de antes (≤ 1e-9 em todos os
// campos); na crista em cosseno e no vinco entre dois anéis lineares, a profundidade é a da referência
// densa (≤ 1e-6 m), onde o modelo de antes (plano tangente no centro do disco) errava por milímetros.

import { describe, it, expect } from 'vitest';
import { v, len, sub } from '../../src/core/vec3.ts';
import type { Vec3 } from '../../src/core/vec3.ts';
import { criarChaoPlano, criarChaoInclinado } from '../../src/sim/chao.ts';
import type { Chao } from '../../src/sim/chao.ts';
import { MODELOS } from '../../src/sim/tips/index.ts';
import type { ContatoPonta } from '../../src/sim/tips/tipo.ts';
import { DIRECOES_16 } from '../../src/sim/tips/disco-fundo.ts';
import { corpoDisco, cristaAnel, cristaReta, discoAntigo, eixoInclinado, referenciaDensa, vinco } from './disco-chao-apoio.ts';

const grau = Math.PI / 180;
const a = 0.002775;
const disco = MODELOS.flat;

function igualAoAntigo(novo: ContatoPonta | null, antigo: ContatoPonta | null, onde: string): void {
  if (antigo === null || novo === null) {
    expect(novo === null, `${onde}: novo ${novo ? 'toca' : 'null'}, antigo ${antigo ? 'toca' : 'null'}`).toBe(antigo === null);
    return;
  }
  const dif = (x: Vec3, y: Vec3) => len(sub(x, y));
  expect(dif(novo.ponto, antigo.ponto), `${onde}: ponto`).toBeLessThanOrEqual(1e-9);
  expect(dif(novo.normal, antigo.normal), `${onde}: normal`).toBeLessThanOrEqual(1e-9);
  expect(Math.abs(novo.profundidade - antigo.profundidade), `${onde}: profundidade`).toBeLessThanOrEqual(1e-9);
  expect(Math.abs(novo.raioGiro - antigo.raioGiro), `${onde}: raioGiro`).toBeLessThanOrEqual(1e-9);
  expect(Math.abs(novo.raioContato - antigo.raioContato), `${onde}: raioContato`).toBeLessThanOrEqual(1e-9);
  expect(novo.pressao).toBe(antigo.pressao);
}

describe('disco no plano e na rampa lisa: o mesmo de antes', () => {
  const chaos: [string, Chao][] = [['plano', criarChaoPlano()], ['plano a 1 cm', criarChaoPlano(0.01)]];
  for (const ang of [5, 15, 30]) for (const az of [0, 120]) {
    const t = Math.tan(ang * grau);
    chaos.push([`rampa ${ang}° az ${az}°`, criarChaoInclinado(t * Math.cos(az * grau), t * Math.sin(az * grau), 0.0005)]);
  }
  // inclinações dos dois lados da transição (2°): em pé, 0 < t < 1 e na borda; desníveis do centro do disco
  const inclinacoes = [0, 0.3, 1, 1.7, 1.99, 2.5, 6, 15, 30];
  for (const [nome, chao] of chaos) {
    it(nome, () => {
      let comparados = 0, tocando = 0;
      for (const incl of inclinacoes) for (const az of [0, 0.7, 2.5, 4.4]) for (const desnivel of [-3e-4, -2e-5, 4e-5, 2e-3]) {
        for (const giro of [0, 1.3]) {
          const x = 0.004, z = -0.003;
          const c = corpoDisco(eixoInclinado(incl * grau, az), v(x, chao.altura(x, z) + desnivel, z), giro);
          const antigo = discoAntigo(c, chao);
          if (antigo && antigo.profundidade < 1e-9) continue; // na fronteira do toque o arredondamento decide
          igualAoAntigo(disco.contato(c, chao), antigo, `${nome} incl ${incl}° az ${az} desnível ${desnivel}`);
          comparados++; if (antigo) tocando++;
        }
      }
      expect(comparados).toBeGreaterThan(250);
      expect(tocando).toBeGreaterThan(100);
    });
  }
});

/** Põe o disco (eixo u, centro em x, z) na altura em que a referência dá ~`alvo` de penetração. */
function posto(chao: Chao, u: Vec3, x: number, z: number, y0: number, alvo = 2e-4): { c: ReturnType<typeof corpoDisco>; ref: number } {
  const r0 = referenciaDensa(chao, v(x, y0, z), u, a);
  const centro = v(x, y0 - (alvo - r0), z);
  return { c: corpoDisco(u, centro, 0.4), ref: referenciaDensa(chao, centro, u, a) };
}

function confere(chao: Chao, c: ReturnType<typeof corpoDisco>, ref: number, onde: string): void {
  const k = disco.contato(c, chao);
  if (ref <= 0) { expect(k, `${onde}: referência ${ref}, sem toque`).toBeNull(); return; }
  expect(k, `${onde}: referência ${ref} toca`).not.toBeNull();
  expect(Math.abs(k!.profundidade - ref), `${onde}: profundidade ${k!.profundidade} × referência ${ref}`).toBeLessThanOrEqual(1e-6);
}

describe('disco sobre a crista em cosseno (2,12 mm × 6 mm): a profundidade da referência densa', () => {
  it('nivelado, a várias distâncias do topo (inclui o máximo no meio da face)', () => {
    const chao = cristaReta();
    for (const x of [0, 0.0004, 0.0013, 0.0025, 0.0035, 0.0045]) {
      const centro = v(x, 0.00212 - 0.0002, 0.0007);
      confere(chao, corpoDisco(v(0, 1, 0), centro, 0.9), referenciaDensa(chao, centro, v(0, 1, 0), a), `nivelado x ${x}`);
    }
  });
  it('inclinado cruzando a crista (o máximo na borda)', () => {
    const chao = cristaReta();
    for (const incl of [0.5, 2, 4, 10]) for (const az of [0, 1.1, 2.2, 3.6]) for (const x of [-0.001, 0, 0.0018]) {
      const { c, ref } = posto(chao, eixoInclinado(incl * grau, az), x, 0.0003, 0.00212);
      confere(chao, c, ref, `reta incl ${incl}° az ${az} x ${x}`);
    }
  });
  it('em anel de 125 mm: nivelado e pouco inclinado na direção radial (o meio da face passa a borda)', () => {
    const chao = cristaAnel();
    for (const incl of [0, 1, 3, 6]) for (const az of [0, Math.PI, 1.6]) for (const dr of [0, 0.0003, -0.0009]) {
      const { c, ref } = posto(chao, eixoInclinado(incl * grau, az), 0.125 + dr, 0, 0.00212);
      confere(chao, c, ref, `anel incl ${incl}° az ${az} dr ${dr}`);
    }
  });
  it('o caso que o plano tangente no centro não via: o disco 0,22 mm dentro da crista', () => {
    const chao = cristaReta(), centro = v(0.0025, 0.0019, 0);
    const c = corpoDisco(v(0, 1, 0), centro);
    const ref = referenciaDensa(chao, centro, v(0, 1, 0), a);
    expect(ref).toBeGreaterThan(1.5e-4);
    expect(discoAntigo(c, chao)).toBeNull();
    confere(chao, c, ref, 'flanco');
  });
});

describe('disco atravessando o vinco entre dois anéis lineares (inclinação 0,15 → 0,35)', () => {
  it('a profundidade da referência densa', () => {
    const chao = vinco();
    for (const dr of [-0.002, -0.0005, 0, 0.0011, 0.0024]) for (const incl of [0, 3, 12]) for (const az of [0, Math.PI, 2]) {
      const { c, ref } = posto(chao, eixoInclinado(incl * grau, az), 0.1 + dr, 0.0002, 0.3 * dr);
      confere(chao, c, ref, `vinco dr ${dr} incl ${incl}° az ${az}`);
    }
  });
});

describe('direções da borda sem sin/cos', () => {
  it('as 16 direções bissectadas são as de 2πk/16', () => {
    DIRECOES_16.forEach(([x, z], k) => {
      expect(Math.abs(x - Math.cos((2 * Math.PI * k) / 16))).toBeLessThanOrEqual(1e-15);
      expect(Math.abs(z - Math.sin((2 * Math.PI * k) / 16))).toBeLessThanOrEqual(1e-15);
    });
  });
});
