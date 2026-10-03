// claude---(disco-chao)
// Ponta plana fora do plano (rodada 2): tigela e domo esféricos analíticos, com profundidade em forma fechada
// no eixo e contra a referência densa fora dele; a normal é a do chão sem a parte na tangente do giro; em giro
// puro o ponto de contato não tem velocidade ao longo da normal; a guarda da normal degenerada.

import { describe, it, expect } from 'vitest';
import { v, add, sub, scale, dot, len, cross } from '../../src/core/vec3.ts';
import type { Vec3 } from '../../src/core/vec3.ts';
import type { Chao } from '../../src/sim/chao.ts';
import { eixo, velocidadeNoPonto } from '../../src/sim/corpo.ts';
import { MODELOS } from '../../src/sim/tips/index.ts';
import { corpoDisco, domo, eixoInclinado, referenciaDensa, tigela } from './disco-chao-apoio.ts';

const grau = Math.PI / 180;
const a = 0.002775;
const R = 0.1;
const disco = MODELOS.flat;

/** Centro do disco (eixo u) posto em (x, z) na altura em que a referência densa dá `alvo` de penetração. */
function posto(chao: Chao, u: Vec3, x: number, z: number, alvo = 2e-4): { centro: Vec3; ref: number } {
  const y0 = chao.altura(x, z), r0 = referenciaDensa(chao, v(x, y0, z), u, a);
  const centro = v(x, y0 - (alvo - r0), z);
  return { centro, ref: referenciaDensa(chao, centro, u, a) };
}

/** Poses fora do eixo: inclinadas em vários azimutes, a 20 e 35 mm do fundo (declive 0,2 e 0,37). */
const POSES: [number, number, number][] = [];
for (const r of [0.02, 0.035]) for (const incl of [0, 1.5, 6, 20]) for (const az of [0, 2.1, 4]) POSES.push([r, incl, az]);

describe('disco na tigela e no domo esféricos (R = 100 mm)', () => {
  it('nivelado no fundo da tigela: o fundo é a borda, d = (h(a) − y)·√(R² − a²)/R', () => {
    for (const pen of [1e-6, 5e-5, 3e-4]) {
      const ha = R - Math.sqrt(R * R - a * a), y = ha - pen;
      const k = disco.contato(corpoDisco(v(0, 1, 0), v(0, y, 0), 0.7), tigela(R))!;
      expect(k).not.toBeNull();
      expect(Math.abs(k.profundidade - (ha - y) * Math.sqrt(R * R - a * a) / R)).toBeLessThanOrEqual(1e-12);
      expect(Math.abs(k.ponto.y - y)).toBeLessThanOrEqual(1e-15); // no plano do disco
      expect(Math.hypot(k.ponto.x, k.ponto.z)).toBeLessThanOrEqual(a * (1 + 1e-12));
    }
  });
  it('nivelado no topo do domo: o fundo é o centro, d = −y, ponto no centro, normal vertical', () => {
    for (const y of [-1e-6, -5e-5, -3e-4]) {
      const k = disco.contato(corpoDisco(v(0, 1, 0), v(0, y, 0), 0.7), domo(R))!;
      expect(k).not.toBeNull();
      expect(Math.abs(k.profundidade + y)).toBeLessThanOrEqual(1e-15);
      expect(len(sub(k.ponto, v(0, y, 0)))).toBeLessThanOrEqual(1e-15);
      expect(len(sub(k.normal, v(0, 1, 0)))).toBeLessThanOrEqual(1e-15);
    }
  });
  for (const [nome, chao] of [['tigela', tigela(R)], ['domo', domo(R)]] as const) {
    it(`${nome}, fora do eixo e inclinado: a profundidade da referência densa (≤ 1e-6 m)`, () => {
      for (const [r, incl, az] of POSES) {
        const u = eixoInclinado(incl * grau, az), { centro, ref } = posto(chao, u, r * 0.6, r * 0.8);
        const k = disco.contato(corpoDisco(u, centro), chao);
        expect(k, `${nome} r ${r} incl ${incl}° az ${az}`).not.toBeNull();
        expect(Math.abs(k!.profundidade - ref), `${nome} r ${r} incl ${incl}° az ${az}`).toBeLessThanOrEqual(1e-6);
      }
    });
  }
});

describe('normal no chão curvo: a do chão no ponto tocado, sem a parte na tangente do giro', () => {
  it('unitária, perpendicular à tangente do giro e, na tigela, a projeção da normal do chão na borda (≤ 1e-12)', () => {
    let removida = 0;
    for (const [nome, chao] of [['tigela', tigela(R)], ['domo', domo(R)]] as const) for (const [r, incl, az] of POSES) {
      const u = eixoInclinado(incl * grau, az), { centro } = posto(chao, u, r * 0.6, r * 0.8);
      const k = disco.contato(corpoDisco(u, centro), chao)!;
      const raio = sub(k.ponto, centro);
      if (len(raio) < 1e-9) continue; // em pé no centro: não há tangente
      const t = scale(cross(u, raio), 1 / len(cross(u, raio)));
      expect(Math.abs(len(k.normal) - 1)).toBeLessThanOrEqual(1e-12);
      expect(Math.abs(dot(k.normal, t))).toBeLessThanOrEqual(1e-12);
      if (nome !== 'tigela') continue;
      // côncava: o ponto mais fundo é da borda, na reta do centro ao ponto do contato
      const fundo = add(centro, scale(raio, a / len(raio)));
      const ng = chao.normal(fundo.x, fundo.z), proj = sub(ng, scale(t, dot(ng, t)));
      expect(len(sub(k.normal, scale(proj, 1 / len(proj)))), `tigela r ${r} incl ${incl}° az ${az}`).toBeLessThanOrEqual(1e-12);
      removida = Math.max(removida, Math.abs(dot(ng, t)));
    }
    expect(removida, 'o chão curvo tem parte da normal na tangente do giro').toBeGreaterThan(1e-4);
  });
});

describe('giro puro no chão curvo', () => {
  it('o ponto de contato não anda ao longo da normal (≤ 1e-12 do módulo); a normal crua andaria', () => {
    let crua = 0, casos = 0;
    for (const chao of [tigela(R), domo(R)]) for (const [r, incl, az] of POSES) {
      if (incl === 0) continue;
      const u = eixoInclinado(incl * grau, az), { centro } = posto(chao, u, r * 0.6, r * 0.8);
      const c = corpoDisco(u, centro, 0.3);
      c.L = scale(eixo(c), c.spec.I3 * 1000); // só giro em torno do eixo, 1000 rad/s
      const k = disco.contato(c, chao)!;
      const vp = velocidadeNoPonto(c, sub(k.ponto, c.p));
      if (len(vp) < 1e-6) continue; // ponto no eixo
      casos++;
      expect(Math.abs(dot(vp, k.normal)) / len(vp)).toBeLessThanOrEqual(1e-12);
      crua = Math.max(crua, Math.abs(dot(vp, chao.normal(k.ponto.x, k.ponto.z))) / len(vp));
    }
    expect(casos).toBeGreaterThan(10);
    expect(crua, 'com a normal crua do chão, o giro entraria na velocidade normal').toBeGreaterThan(1e-4);
  });
  it('girar o corpo em torno do próprio eixo não muda o contato (só o arredondamento do eixo, ≤ 1e-12), no chão curvo também', () => {
    // a base do disco é presa ao mundo, não ao corpo; o giro só muda o eixo(c) no último bit do quatérnio
    for (const chao of [tigela(R), domo(R)]) for (const [r, incl, az] of POSES) {
      const u = eixoInclinado(incl * grau, az), { centro } = posto(chao, u, r * 0.6, r * 0.8);
      const k0 = disco.contato(corpoDisco(u, centro, 0), chao)!;
      for (const giro of [1.3, 4]) {
        const k = disco.contato(corpoDisco(u, centro, giro), chao)!, onde = `r ${r} incl ${incl}° az ${az} giro ${giro}`;
        expect(len(sub(k.ponto, k0.ponto)), onde).toBeLessThanOrEqual(1e-12);
        expect(len(sub(k.normal, k0.normal)), onde).toBeLessThanOrEqual(1e-12);
        expect(Math.abs(k.profundidade - k0.profundidade), onde).toBeLessThanOrEqual(1e-12);
        expect(Math.abs(k.raioGiro - k0.raioGiro), onde).toBeLessThanOrEqual(1e-12);
      }
    }
  });
});

describe('guarda da normal', () => {
  it('normal do chão quase paralela à tangente do giro (n_y = 1e-170): saída finita e normal unitária', () => {
    // altura plana 0,1 mm acima do disco; normal quase horizontal (o quadrado de n_y vira zero): no centro ao
    // longo de x, o que manda o candidato analítico para a borda em −x; no resto ao longo de z, a tangente ali
    const nCentro = v(1, 1e-170, 0), nResto = v(0, 1e-170, 1);
    const chao: Chao = {
      altura: () => 1e-4,
      normal: (x, z) => (Math.abs(x) < 1e-6 && Math.abs(z) < 1e-6 ? nCentro : nResto),
    };
    const k = disco.contato(corpoDisco(v(0, 1, 0), v(0, 0, 0)), chao)!;
    expect(k).not.toBeNull();
    for (const x of [k.normal.x, k.normal.y, k.normal.z, k.ponto.x, k.ponto.y, k.ponto.z, k.profundidade, k.raioGiro]) {
      expect(Number.isFinite(x)).toBe(true);
    }
    expect(Math.abs(len(k.normal) - 1)).toBeLessThanOrEqual(1e-12);
  });
});
