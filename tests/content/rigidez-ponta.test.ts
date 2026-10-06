// claude---(ponta-johnson)
// Rigidez de inclinação da ponta plana, k = (4/3)·E*·a³ (punção plana circular inclinada; Johnson, Contact Mechanics, cap. 5),
// com E* = 1/((1 − ν₁²)/E₁ + (1 − ν₂²)/E₂) do par material da ponta × estádio (plástico).
import { describe, it, expect } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { validarModulos } from '../../src/content/carregar.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { materialDaPontaDado, moduloEfetivoPonta } from '../../src/content/rigidez-ponta.ts';
import { modulosMinimos } from './fixtures.ts';

const carregar = (forma?: string): Dados => {
  const m = modulosMinimos();
  const t = (m['/data/parts/tips/lf.ts'] as { default: object }).default;
  const d = validarModulos(forma ? { ...m, '/data/parts/tips/lf.ts': { default: { ...t, forma } } } : m);
  expect(d.erros).toEqual([]);
  return d;
};
const lado = (E: number, nu: number) => (1 - nu * nu) / E;

describe('rigidez de inclinação da ponta plana', () => {
  it('material da ponta: borracha só na forma borracha (como materialDaPonta do sim/fatos-contato.ts)', () => {
    expect(materialDaPontaDado('borracha')).toBe('borracha');
    for (const f of ['flat', 'bola', 'afiada'] as const) expect(materialDaPontaDado(f)).toBe('plastico');
  });

  it('flat: E* do plástico × plástico; borracha: da borracha × plástico', () => {
    const a = 0.003;
    const flat = compilarBey('b1', carregar());
    expect(flat.ponta.rigidezInclinacao).toBeCloseTo((4 / 3) * a ** 3 / (2 * lado(3e9, 0.4)), 9);
    const borracha = compilarBey('b1', carregar('borracha'));
    expect(borracha.ponta.rigidezInclinacao).toBeCloseTo((4 / 3) * a ** 3 / (lado(6e6, 0.5) + lado(3e9, 0.4)), 12);
  });

  it('o tuning da elasticidade vale (chave fisica.elasticidade.<material>.E)', () => {
    const d = carregar();
    const fixo = moduloEfetivoPonta(d.fisica!, 'flat', d.tuning);
    expect(Math.abs(fixo * 2 * lado(3e9, 0.4) - 1)).toBeLessThan(1e-12);
    const comFaixa = carregar();
    const fonte = { tipo: 'estimativa', ref: 't' };
    const el = comFaixa.fisica!.elasticidade!;
    comFaixa.fisica = {
      ...comFaixa.fisica!, elasticidade: { ...el, plastico: { E: { min: 2e9, max: 4e9, fonte }, nu: { si: 0.4, fonte } } }
    } as Dados['fisica'];
    comFaixa.tuning['fisica.elasticidade.plastico.E'] = 2e9;
    expect(Math.abs(moduloEfetivoPonta(comFaixa.fisica!, 'flat', comFaixa.tuning) * 2 * lado(2e9, 0.4) - 1)).toBeLessThan(1e-12);
  });

  it('sem elasticidade no data/fisica.ts: erro claro na ponta plana; bola e afiada não precisam', () => {
    const d = carregar();
    d.fisica = { ...d.fisica!, elasticidade: undefined } as Dados['fisica'];
    expect(() => compilarBey('b1', d)).toThrow('elasticidade');
    const b = carregar('bola');
    b.fisica = { ...b.fisica!, elasticidade: undefined } as Dados['fisica'];
    expect(compilarBey('b1', b).ponta.rigidezInclinacao).toBe(0);
  });
});
