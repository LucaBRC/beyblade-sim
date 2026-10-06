// claude---(arena-lab)
// Contato da roda com a parede analítica contra a conta exata do cilindro e do cone: profundidade e normal
// na face (90° e 80–89°, até 5 mm, onde o campo de altura pula para o topo), folga especulativa, abertura,
// ponta da abertura, topo e bey inclinado (contra a força bruta em 4096 pontos do círculo).
import { describe, it, expect } from 'vitest';
import { v } from '../../src/core/vec3.ts';
import { fromAxisAngle } from '../../src/core/quat.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import type { ParedeLab, SegmentoLab } from '../../src/sim/parede-lab.ts';
import { penetracaoParede } from '../../src/sim/parede-lab.ts';
import { contatosParede } from '../../src/sim/contato-parede.ts';
import { CONTATO_PADRAO } from '../../src/sim/manifold.ts';
import { senCos, setorLab } from '../../src/content/compilar-lab.ts';
import { contornoDeCilindros } from '../../src/content/contorno-bey.ts';
import { specTeste } from './apoio.ts';

const grau = Math.PI / 180;
const RW = 0.28, R = 0.022, L = 0.02;
const PAR = { atrito: 0, restituicao: 0.5 };
const CONTATO = { metal: PAR, plastico: PAR, borracha: PAR };
function parede(beta = 90 * grau, segmentos: SegmentoLab[] = [{ altura: 0.04, setor: null }]): ParedeLab {
  return { ...senCos(beta), externo: 0.33, segmentos, contato: CONTATO, raio: RW, base: 0 };
}
/** bey cilíndrico de teste (raio 22 mm, faixa de 15 a 23 mm), em pé, com o centro horizontal em (d·cos a, d·sen a) */
function corpo(d: number, a = 0, spec = specTeste()) {
  const c = criarCorpo(spec);
  c.p = v(d * Math.cos(a), L, d * Math.sin(a));
  return c;
}
const fundo = (k: ReturnType<typeof contatosParede>) => k.reduce((x, y) => (y.profundidade > x.profundidade ? y : x));

describe('contato da roda com a parede analítica', () => {
  it('face vertical: profundidade d + R − Rw exata e normal −r̂, em qualquer ângulo, até 5 mm', () => {
    for (const a of [0, 37 * grau, 200 * grau]) {
      for (const delta of [0.00005, 0.0005, 0.001, 0.002, 0.005]) {
        const k = contatosParede(corpo(RW - R + delta, a), parede(), CONTATO_PADRAO, 0.0005);
        const f = fundo(k);
        expect(Math.abs(f.profundidade - delta)).toBeLessThan(1e-12);
        expect(Math.abs(f.normal.x + Math.cos(a)) + Math.abs(f.normal.y) + Math.abs(f.normal.z + Math.sin(a))).toBeLessThan(1e-12);
        expect(k).toHaveLength(2); // os dois círculos do casco (15 e 23 mm), em lobos separados pela altura
      }
    }
  });

  it('face a 80, 85 e 89°: (d + R − Rw)·senβ − y·cosβ no círculo de baixo e normal (−senβ, cosβ), até 5 mm', () => {
    for (const b of [80, 85, 89]) {
      const s = Math.sin(b * grau), co = Math.cos(b * grau);
      for (const delta of [0.00005, 0.0005, 0.001, 0.002, 0.005]) {
        const d = RW - R + (delta + 0.015 * co) / s;
        const f = fundo(contatosParede(corpo(d), parede(b * grau), CONTATO_PADRAO, 0.0005));
        expect(Math.abs(f.profundidade - delta)).toBeLessThan(1e-12);
        expect(Math.abs(f.normal.x + s) + Math.abs(f.normal.y - co) + Math.abs(f.normal.z)).toBeLessThan(1e-12);
      }
    }
  });

  it('folga especulativa: 0,1 mm entra com profundidade −0,1 mm; 0,5 mm parado não entra; entra se vier rápido', () => {
    const perto = fundo(contatosParede(corpo(RW - R - 0.0001), parede(), CONTATO_PADRAO, 0.0005));
    expect(perto.profundidade).toBeCloseTo(-0.0001, 12);
    expect(contatosParede(corpo(RW - R - 0.0005), parede(), CONTATO_PADRAO, 0.0005)).toEqual([]);
    const rapido = corpo(RW - R - 0.0005);
    rapido.v = v(1, 0, 0); // anda 0,5 mm no tick
    expect(fundo(contatosParede(rapido, parede(), CONTATO_PADRAO, 0.0005)).profundidade).toBeCloseTo(-0.0005, 12);
  });

  it('abertura: no meio dela não há parede; fora dela, há', () => {
    const w = parede(90 * grau, [{ altura: 0.04, setor: setorLab(15 * grau, 330 * grau) }]); // abertura de 30° em torno de 0
    expect(contatosParede(corpo(RW - R + 0.002, 0), w, CONTATO_PADRAO, 0.0005)).toEqual([]);
    expect(fundo(contatosParede(corpo(RW - R + 0.002, 90 * grau), w, CONTATO_PADRAO, 0.0005)).profundidade).toBeCloseTo(0.002, 12);
  });

  it('ponta da abertura: o bey dentro da abertura que encosta de lado leva a normal da ponta, tangente à volta', () => {
    const w = parede(90 * grau, [{ altura: 0.04, setor: setorLab(15 * grau, 330 * grau) }]);
    // centro a 290 mm (passou do pé), na abertura; a ponta em 15° fica a 290·sen(15° − a) do centro
    const a = 15 * grau - Math.asin((R - 0.001) / 0.29);
    const f = fundo(contatosParede(corpo(0.29, a), w, CONTATO_PADRAO, 0.0005));
    expect(f.profundidade).toBeCloseTo(0.001, 9);
    // normal para fora do sólido na ponta do começo: −(−sen 15°, cos 15°)
    expect(f.normal.x).toBeCloseTo(Math.sin(15 * grau), 9);
    expect(f.normal.z).toBeCloseTo(-Math.cos(15 * grau), 9);
  });

  it('topo: o contorno acima da parede passa; o de baixo bate na face', () => {
    const baixa = parede(90 * grau, [{ altura: 0.01, setor: null }]);
    expect(contatosParede(corpo(RW - R + 0.002), baixa, CONTATO_PADRAO, 0.0005)).toEqual([]);
    const comTrack = specTeste(
      { contorno: contornoDeCilindros([{ raio: 0.012, y0: 0.004, y1: 0.006, material: 'plastico' }, { raio: R, y0: 0.015, y1: 0.023, material: 'metal' }]) }
    );
    const k = contatosParede(corpo(RW - 0.012 + 0.001, 0, comTrack), baixa, CONTATO_PADRAO, 0.0005);
    expect(fundo(k).profundidade).toBeCloseTo(0.001, 12);
    expect(fundo(k).material).toBe('plastico');
  });

  it('bey inclinado: a profundidade bate com a força bruta do sólido em 4096 pontos do círculo', () => {
    for (const b of [90, 80]) {
      const w = parede(b * grau);
      const c = corpo(RW - R + (0.001 + 0.02 * Math.cos(b * grau)) / Math.sin(b * grau), 0.3);
      c.q = fromAxisAngle(v(Math.sin(0.3), 0, -Math.cos(0.3)), 12 * grau); // inclina para a parede
      const f = fundo(contatosParede(c, w, CONTATO_PADRAO, 0.0005));
      let bruto = -Infinity;
      const o = { g: 0, nx: 0, ny: 0, nz: 0 };
      for (const y of [0.015, 0.023]) {
        const centro = { x: c.p.x, y: c.p.y, z: c.p.z };
        const u = { x: Math.sin(12 * grau) * Math.cos(0.3), y: Math.cos(12 * grau), z: Math.sin(12 * grau) * Math.sin(0.3) };
        const cc = { x: centro.x + u.x * (y - L), y: centro.y + u.y * (y - L), z: centro.z + u.z * (y - L) };
        // base do plano do círculo: e1 horizontal ⊥ u, e2 = u × e1
        const e1 = { x: -Math.sin(0.3), y: 0, z: Math.cos(0.3) };
        const e2 = { x: u.y * e1.z - u.z * e1.y, y: u.z * e1.x - u.x * e1.z, z: u.x * e1.y - u.y * e1.x };
        for (let i = 0; i < 4096; i++) {
          const t = (2 * Math.PI * i) / 4096, co = Math.cos(t), se = Math.sin(t);
          bruto = Math.max(
            bruto, penetracaoParede(w, cc.x + R * (co * e1.x + se * e2.x), cc.y + R * (co * e1.y + se * e2.y), cc.z + R * (co * e1.z + se * e2.z), o).g
          );
        }
      }
      expect(Math.abs(f.profundidade - bruto)).toBeLessThan(1e-8);
    }
  });

  it('manifold desligado: um ponto só, o mais fundo', () => {
    const k = contatosParede(corpo(RW - R + 0.001), parede(), { ...CONTATO_PADRAO, manifold: false }, 0.0005);
    expect(k).toHaveLength(1);
  });
});
