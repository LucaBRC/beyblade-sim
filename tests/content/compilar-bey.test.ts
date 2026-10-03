// claude---(content-teste-compilar-bey)
import { describe, it, expect } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { validarModulos } from '../../src/content/carregar.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { CILINDROS, modulosMinimos } from './fixtures.ts';

const carregar = (extra: Record<string, unknown> = {}): Dados => {
  const d = validarModulos({ ...modulosMinimos(), ...extra });
  expect(d.erros).toEqual([]);
  return d;
};

// Valores esperados à mão: cada cilindro empilhado a partir de hR = 15 mm.
// claude---(pilha-assento) pilha por assento: a clear wheel e a face descem até encostar (fundo no topo da de baixo)
const hR = 0.015;
const C = CILINDROS;
const pecas = [
  // centro vertical já no quadro do bey (y = 0 no fundo da ponta)
  { c: C.tip, yc: C.tip.altura / 2 },
  { c: C.track, yc: hR - C.track.altura / 2 },
  { c: C.mw, yc: hR + C.mw.altura / 2 },
  { c: C.cw, yc: hR + C.mw.altura + C.cw.altura / 2 }, // fundo da cw no topo da roda
  { c: C.face, yc: hR + C.mw.altura + C.cw.altura + C.face.altura / 2 }, // fundo da face no topo da cw
];
const massa = (c: { gramas: number }) => c.gramas / 1000;
const M = pecas.reduce((s, p) => s + massa(p.c), 0);
const L = pecas.reduce((s, p) => s + massa(p.c) * p.yc, 0) / M;
const I3 = pecas.reduce((s, p) => s + (massa(p.c) * p.c.raio ** 2) / 2, 0);
const I1 = pecas.reduce(
  (s, p) => s + (massa(p.c) * (3 * p.c.raio ** 2 + p.c.altura ** 2)) / 12 + massa(p.c) * (p.yc - L) ** 2, 0);

describe('compilarBey', () => {
  it('massa, l, I3 e I1 batem com eixos paralelos feitos à mão', () => {
    const s = compilarBey('b1', carregar());
    expect(s.massa).toBeCloseTo(M, 12);
    expect(s.l).toBeCloseTo(L, 12);
    expect(s.I3).toBeCloseTo(I3, 14);
    expect(s.I1).toBeCloseTo(I1, 14);
    expect(s.id).toBe('b1');
    expect(s.nome).toBe('B1');
    // o centro de massa fica entre o fundo da ponta e o topo da face
    expect(s.l).toBeGreaterThan(0.01);
    expect(s.l).toBeLessThan(0.0235);
  });

  it('roda, ponta, ar, restituição e sentido', () => {
    const s = compilarBey('b1', carregar());
    expect(s.roda.raio).toBeCloseTo(0.023, 12);
    expect(s.roda.alturaBase).toBeCloseTo(0.015, 12);
    expect(s.ponta.forma).toBe('flat');
    expect(s.ponta.raio).toBeCloseTo(0.003, 12);
    expect(s.ponta.atrito).toBeCloseTo(0.275, 12);
    expect(s.ponta.raioGiro).toBeCloseTo(0.0003, 12);
    // claude---(ponta-johnson) k = (4/3)·E*·a³, E* do par plástico × plástico da fixture (E 3 GPa, ν 0,4)
    expect(s.ponta.rigidezInclinacao).toBeCloseTo((4 / 3) * (3e9 / (2 * (1 - 0.16))) * 0.003 ** 3, 9);
    expect(s.ponta.solta).toBe(false);
    // claude---(ar-geometrico) c = 1,935·ρ·√ν·r⁴·arFormato, r = 23 mm, arFormato = √8 (média geométrica de [1, 8]); detalhes em arrasto-ar.test.ts
    expect(s.ar.c).toBeCloseTo(1.935 * 1.204 * Math.sqrt(1.516e-5) * 0.023 ** 4 * Math.sqrt(8), 18);
    expect(s.restituicao).toBeCloseTo(0.25, 12);
    expect(s.sentido).toBe(1);
  });

  it('bey esquerdo e ponta solta', () => {
    const m = modulosMinimos();
    const b = (m['/data/beys/b1.ts'] as { default: object }).default;
    const t = (m['/data/parts/tips/lf.ts'] as { default: object }).default;
    const d = carregar({
      '/data/beys/b1.ts': { default: { ...b, sentido: 'esquerda' } },
      '/data/parts/tips/lf.ts': { default: { ...t, solta: true } },
    });
    const s = compilarBey('b1', d);
    expect(s.sentido).toBe(-1);
    expect(s.ponta.solta).toBe(true);
  });

  it('tuning da altura da roda desloca o empilhamento (faixa) e a roda', () => {
    const m = modulosMinimos();
    const b = (m['/data/beys/b1.ts'] as { default: { alturaDaRoda: { fonte: object } } }).default;
    const faixaH = { min: 0.0145, max: 0.0155, fonte: b.alturaDaRoda.fonte };
    const base = { '/data/beys/b1.ts': { default: { ...b, alturaDaRoda: faixaH } } };
    const meio = compilarBey('b1', carregar(base));
    expect(meio.roda.alturaBase).toBeCloseTo(0.015, 12);
    const d = carregar(base);
    d.tuning['b1.alturaDaRoda'] = 0.0155;
    const alto = compilarBey('b1', d);
    expect(alto.roda.alturaBase).toBeCloseTo(0.0155, 12);
    expect(alto.l).toBeGreaterThan(meio.l);
    d.tuning['b1.alturaDaRoda'] = 0.02;
    expect(() => compilarBey('b1', d)).toThrow('fora da faixa');
  });

  it('erros claros: bey inexistente e física ausente', () => {
    expect(() => compilarBey('nao-existe', carregar())).toThrow("bey 'nao-existe'");
    const d = carregar();
    d.fisica = null;
    expect(() => compilarBey('b1', d)).toThrow('data/fisica.ts');
  });
});

// claude---(content-1b)
describe('compilarBey: ponta solta (ES)', () => {
  const comTipSolto = (extra: Record<string, unknown> = {}): Dados => {
    const m = modulosMinimos();
    const t = (m['/data/parts/tips/lf.ts'] as { default: object }).default;
    const f = { tipo: 'estimativa', ref: 'teste' };
    return carregar({
      '/data/parts/tips/lf.ts': {
        default: {
          ...t, solta: true,
          atritoInterno: { min: 0.05, max: 0.3, fonte: f }, raioInterno: { min: 0.0005, max: 0.0015, fonte: f },
          ...extra,
        },
      },
    });
  };

  it('passa atritoInterno e raioInterno resolvidos (ponto médio da faixa)', () => {
    const s = compilarBey('b1', comTipSolto());
    expect(s.ponta.solta).toBe(true);
    expect(s.ponta.atritoInterno).toBeCloseTo(0.175, 12);
    expect(s.ponta.raioInterno).toBeCloseTo(0.001, 12);
  });

  it('o tuning tips.<id>.atritoInterno e raioInterno vale', () => {
    const d = comTipSolto();
    d.tuning['tips.lf.atritoInterno'] = 0.1;
    d.tuning['tips.lf.raioInterno'] = 0.0008;
    const s = compilarBey('b1', d);
    expect(s.ponta.atritoInterno).toBe(0.1);
    expect(s.ponta.raioInterno).toBe(0.0008);
  });

  it('ponta presa (solta = false) fica com 0 nos dois, mesmo que o dado traga valores', () => {
    const s = compilarBey('b1', comTipSolto({ solta: false }));
    expect(s.ponta.atritoInterno).toBe(0);
    expect(s.ponta.raioInterno).toBe(0);
  });
});
