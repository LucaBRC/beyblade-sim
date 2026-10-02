// claude---(content-teste-contorno-peca)
import { describe, expect, it } from 'vitest';
import { fatiasDaPeca } from '../../src/content/contorno-peca.ts';
import type { ContornoGerado } from '../../src/content/formatos-gerados.ts';
import { CILINDROS, geometriaCilindro } from './fixtures.ts';

const C = CILINDROS;

describe('fatiasDaPeca: regra da borracha (nível da peça)', () => {
  const geo = geometriaCilindro(C.cw);
  const R = 0.02;
  const contorno = (borracha: number[]): ContornoGerado => ({
    id: C.cw.id, origem: 't', n: 8,
    faixas: [{ y0: geo.yMin, y1: geo.yMax, raios: new Array<number>(8).fill(R) }],
    borracha: [{ y0: geo.yMin, y1: geo.yMax, raios: borracha }],
  });
  const peca = { id: C.cw.id, geo };

  it('borracha ≥ raio − 0,05 mm vira borracha; abaixo disso, ou 0, fica plástico', () => {
    const b = [R, R - 0.05e-3, R - 0.06e-3, 0, R + 0.001, 0, 0.001, R - 0.0001];
    const [f] = fatiasDaPeca(peca, 0, 'plastico', new Map([[C.cw.id, contorno(b)]]), 8);
    expect([...f!.materiais]).toEqual([
      'borracha', 'borracha', 'plastico', 'plastico', 'borracha', 'plastico', 'plastico', 'plastico',
    ]);
    expect([...f!.raios]).toEqual(new Array<number>(8).fill(R));
  });

  it('o deslocamento vertical vale para a peça inteira', () => {
    const [f] = fatiasDaPeca(peca, 0.01, 'plastico', new Map([[C.cw.id, contorno(new Array<number>(8).fill(0))]]), 8);
    expect(f!.y0).toBeCloseTo(geo.yMin + 0.01, 12);
    expect(f!.y1).toBeCloseTo(geo.yMax + 0.01, 12);
  });
});
