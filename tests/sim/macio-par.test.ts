// claude---(f2b-ligar)
// A mola de um par macio: rigidez de Hertz no choque de referência e o ζ da descrição (o content o tira da
// restituição). Fora do caminho: o quique 1D com as regras do solver e a bisseção em ζ que acerta o e nele. A
// classificação: nos extremos das faixas de data/fisica.ts, todo par descrito como macio fica abaixo do teto
// ωh < π/2 (senão molaDe devolve undefined e o par cai para rígido).
import { describe, it, expect } from 'vitest';
import { molaDe, quique1D, zetaDoQuique, TETO_MACIO, ZETA_MACIO } from '../../src/sim/macio-par.ts';
import { moduloEfetivo, rigidezImpacto, TETO_OMEGA_H } from '../../src/sim/macio.ts';
import { DT } from '../../src/sim/mundo.ts';
import fisica from '../../data/fisica.ts';

const borrachaAbs = { moduloEfetivo: moduloEfetivo({ E: 6.5e6, nu: 0.495 }, { E: 2.95e9, nu: 0.385 }), raio: 0.0065, massa: 0.0125, velocidade: 1.25 };
const media = (k: number, zeta: number, m: number, v: number): number => {
  let s = 0;
  for (let j = 0; j < 8; j++) s += quique1D(k, zeta, m, v, DT, (j + 0.5) / 8).e;
  return s / 8;
};

describe('mola do par macio', () => {
  it('o quique 1D perde mais com ζ maior', () => {
    const k = rigidezImpacto(0.0125, 1.25, borrachaAbs.moduloEfetivo, 0.0065);
    const es = [0, 0.1, 0.3, 0.6].map((z) => media(k, z, 0.0125, 1.25));
    for (let i = 1; i < es.length; i++) expect(es[i]!).toBeLessThan(es[i - 1]!);
    expect(es[0]!).toBeLessThan(1);
  });

  it('o ζ achado acerta a restituição média do quique (1e-6); acima do alcançável, ζ = 0', () => {
    const k = rigidezImpacto(0.0125, 1.25, borrachaAbs.moduloEfetivo, 0.0065);
    for (const e of [0.1, 0.25, 0.4]) {
      const z = zetaDoQuique(e, k, 0.0125, 1.25, DT);
      expect(z).toBeGreaterThan(0);
      expect(Math.abs(media(k, z, 0.0125, 1.25) - e)).toBeLessThan(1e-6);
    }
    expect(zetaDoQuique(0.99, k, 0.0125, 1.25, DT)).toBe(0);
  });

  it('molaDe: rigidez de Hertz, o ζ fixo (ZETA_MACIO = 10, o contactDampingRatio do Box2D), a mesma resposta (cache)', () => {
    const m = molaDe(borrachaAbs, DT)!;
    expect(m.rigidez).toBe(rigidezImpacto(0.0125, 1.25, borrachaAbs.moduloEfetivo, 0.0065));
    expect(m.zeta).toBe(ZETA_MACIO);
    expect(ZETA_MACIO).toBe(10);
    expect(molaDe(borrachaAbs, DT)).toBe(m);
    expect(molaDe({ ...borrachaAbs }, DT)).toEqual(m);
  });

  it('par rígido demais para o passo (zamak × zamak) cai para rígido: sem mola', () => {
    const metal = { moduloEfetivo: moduloEfetivo({ E: 96e9, nu: 0.27 }, { E: 96e9, nu: 0.27 }), raio: 0.0065, massa: 0.0125, velocidade: 1.25 };
    expect(molaDe(metal, DT)).toBeUndefined();
  });

  it('nos extremos das faixas de data/fisica.ts, borracha × plástico e borracha × metal ficam abaixo de ωh = π/2', () => {
    const el = fisica.elasticidade!, cm = fisica.contatoMacio!;
    const f = (x: { min: number; max: number } | { si: number }, lado: 'min' | 'max') => ('si' in x ? x.si : x[lado]);
    for (const outro of ['plastico', 'metal'] as const) {
      // o mais duro: E no máximo, ν no máximo (1 − ν² menor), R e v no máximo, m no mínimo
      const Ee = moduloEfetivo({ E: f(el.borracha.E, 'max'), nu: f(el.borracha.nu, 'max') }, { E: f(el[outro].E, 'max'), nu: f(el[outro].nu, 'max') });
      const m = f(cm.massaReferencia, 'min'), k = rigidezImpacto(m, f(cm.vReferencia, 'max'), Ee, f(cm.raioBorracha, 'max'));
      expect(Math.sqrt(k / m) * DT).toBeLessThan(TETO_OMEGA_H);
    }
  });

  it('o teto do alvo macio é 3 m/s (o maxContactPushSpeed do Box2D)', () => {
    expect(TETO_MACIO).toBe(3);
  });
});
