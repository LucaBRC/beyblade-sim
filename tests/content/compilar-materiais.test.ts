// claude---(content-teste-compilar-materiais)
import { describe, it, expect } from 'vitest';
import { compilarMateriais } from '../../src/content/compilar-materiais.ts';
import { validarModulos } from '../../src/content/carregar.ts';
import type { ChavePar } from '../../src/sim/materiais.ts';
import { modulosMinimos } from './fixtures.ts';

const CHAVES: ChavePar[] = [
  'metal-metal', 'metal-plastico', 'metal-borracha', 'plastico-plastico', 'plastico-borracha', 'borracha-borracha',
];

describe('compilarMateriais', () => {
  it('as seis chaves, cada uma no ponto médio da faixa quando não há tuning', () => {
    const d = validarModulos(modulosMinimos());
    expect(d.erros).toEqual([]);
    const t = compilarMateriais(d);
    expect(Object.keys(t).sort()).toEqual([...CHAVES].sort());
    expect(t['metal-metal'].atrito).toBeCloseTo(0.35, 12);
    expect(t['metal-metal'].restituicao).toBeCloseTo(0.5, 12);
    expect(t['plastico-borracha'].atrito).toBeCloseTo(0.9, 12);
    expect(t['plastico-borracha'].restituicao).toBeCloseTo(0.25, 12);
  });

  it('o tuning fisica.materiais.<par>.atrito|restituicao vale; fora da faixa lança', () => {
    const d = validarModulos(modulosMinimos());
    d.tuning['fisica.materiais.metal-borracha.atrito'] = 1.0;
    d.tuning['fisica.materiais.metal-borracha.restituicao'] = 0.2;
    const t = compilarMateriais(d);
    expect(t['metal-borracha']).toEqual({ atrito: 1.0, restituicao: 0.2 });
    expect(t['metal-metal'].atrito).toBeCloseTo(0.35, 12);
    d.tuning['fisica.materiais.metal-borracha.atrito'] = 2;
    expect(() => compilarMateriais(d)).toThrow('fora da faixa');
  });

  it('sem data/fisica.ts lança', () => {
    const d = validarModulos(modulosMinimos());
    d.fisica = null;
    expect(() => compilarMateriais(d)).toThrow('data/fisica.ts');
  });
});
