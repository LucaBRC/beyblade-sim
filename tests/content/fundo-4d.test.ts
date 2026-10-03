// claude---(sistema-4d) fundo 4D (X:D, F:D): a ponta inclui o track; o bey tem 4 peças.
import { describe, expect, it } from 'vitest';
import { bey, faixa, faixaMm, fonte, g, mm, tip } from '../../src/content/autoria.ts';
import { validarModulos } from '../../src/content/carregar.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { CILINDROS, geometriaCilindro, modulosMinimos } from './fixtures.ts';
import type { Cilindro } from './fixtures.ts';

const F = fonte('medicao', 'teste');
/** o fundo 4D: 12 mm de raio, 21 mm de altura, base no 0 do quadro da malha */
const FUNDO: Cilindro = { id: 'g-x4d', raio: 0.012, altura: 0.021, yMin: 0, gramas: 7.2 };
const mod = (valor: unknown) => ({ default: valor });

function modulos(opcoes: { fundo4d: boolean; comTrack: boolean }): Record<string, unknown> {
  return {
    ...modulosMinimos(),
    [`/data/geometria/${FUNDO.id}.gerado.ts`]: mod(geometriaCilindro(FUNDO)),
    '/data/parts/tips/x4d.ts': mod(tip({
      id: 'x4d', nome: 'X4D', massa: g(FUNDO.gramas, F), geometria: FUNDO.id, forma: 'flat', raio: mm(2.78, F),
      atrito: faixa(0.1, 0.45, fonte('literatura', 'teste')), raioGiro: faixaMm(0.02, 0.5, fonte('design', 'teste')),
      ...(opcoes.fundo4d ? { fundo4d: { contornoAcimaDe: mm(3, F) } } : {}),
    })),
    '/data/beys/b4d.ts': mod(bey({
      id: 'b4d', nome: 'B4D', sentido: 'direita', tipo: 'ataque', fonteTipo: F, alturaDaRoda: mm(21, F),
      pecas: { face: 'f1', clearWheel: 'cw1', metalWheel: 'mw1', tip: 'x4d', ...(opcoes.comTrack ? { track: 't1' } : {}) },
    })),
  };
}

describe('fundo 4D', () => {
  it('bey sem track com ponta 4D: compila com 4 peças e o contorno do fundo só acima do corte', () => {
    const d = validarModulos(modulos({ fundo4d: true, comTrack: false }));
    expect(d.erros).toEqual([]);
    const spec = compilarBey('b4d', d);
    const C = CILINDROS;
    expect(spec.massa).toBeCloseTo((FUNDO.gramas + C.mw.gramas + C.cw.gramas + C.face.gramas) / 1000, 12);
    // o fundo vai de 0 a 21 mm no quadro do bey; o contorno dele começa no corte (3 mm), com o raio do fundo (12 mm)
    expect(spec.contorno[0]!.y0).toBeCloseTo(0.003, 12);
    expect(spec.contorno[0]!.raios[0]).toBeCloseTo(0.012, 12);
    expect(spec.contorno[0]!.materiais[0]).toBe('plastico');
    expect(spec.ponta.forma).toBe('flat');
  });

  it('bey sem track com ponta comum é erro de carga em pecas.track', () => {
    const d = validarModulos(modulos({ fundo4d: false, comTrack: false }));
    expect(d.erros).toEqual([expect.stringMatching(/^data\/beys\/b4d\.ts → pecas\.track: sem track, a ponta 'x4d' precisa ser um fundo 4D/)]);
    expect(d.beys.has('b4d')).toBe(false);
  });

  it('fundo 4D com track por cima é erro de carga', () => {
    const d = validarModulos(modulos({ fundo4d: true, comTrack: true }));
    expect(d.erros).toEqual([expect.stringMatching(/^data\/beys\/b4d\.ts → pecas\.track: a ponta 'x4d' é um fundo 4D/)]);
  });
});
