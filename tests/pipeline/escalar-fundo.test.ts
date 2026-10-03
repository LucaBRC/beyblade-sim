// claude---(sistema-4d)
// O F:D não tem malha no dump: a do X:D entra escalada para a largura e a altura da Beywiki.
import { describe, it, expect } from 'vitest';
import { escalarPara } from '../../pipeline/escalar.ts'; // claude---(integra-modelos) saiu do fontes.ts
import { limites } from '../../pipeline/malha.ts';

const caixa = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => ({
  nome: 't',
  triangulos: Float64Array.from([x0, y0, z0, x1, y1, z1, x0, y1, z1]),
});

describe('escalarPara', () => {
  it('leva a maior extensão horizontal à largura e y à altura, em torno da origem', () => {
    const m = escalarPara(caixa(-10, 10, 0, 20, -20, 20), 20, 10);
    const { min, max } = limites(m.triangulos);
    expect(max[2] - min[2]).toBeCloseTo(20, 12); // z era a maior (40) → 20: escala 0,5
    expect(max[0] - min[0]).toBeCloseTo(10, 12); // x com a mesma escala de z
    expect(max[1] - min[1]).toBeCloseTo(10, 12);
    expect(min[0]).toBeCloseTo(-5, 12); // sem translação: o eixo de giro fica em x = z = 0
  });

  it('não altera a malha original', () => {
    const m = caixa(-1, 1, 0, 1, -1, 1);
    const antes = Array.from(m.triangulos);
    escalarPara(m, 5, 5);
    expect(Array.from(m.triangulos)).toEqual(antes);
  });
});
