// claude---(leva-thingiverse)
// As 16 peças do Thingiverse: a orientação (rotação própria, sem espelhar), o STL de física gravado no acervo e as medidas contra a Fandom.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACERVO } from '../../pipeline/fontes.ts';
import { lerStl, limites } from '../../pipeline/malha.ts';
import { propriedadesMassa } from '../../pipeline/massa.ts';
import { orientar, orientarPeca } from '../../pipeline/orientar-thingiverse.ts';
import { PECAS_THINGIVERSE, arquivoFisica } from '../../pipeline/pecas-thingiverse.ts';

const temAcervo = existsSync(join(ACERVO, 'modelagem/fisica/thingiverse'));
const peca = (id: string) => PECAS_THINGIVERSE.find((p) => p.id === id)!;
const fisica = (id: string): Float64Array => lerStl(readFileSync(join(ACERVO, arquivoFisica(peca(id))))).triangulos;

/** Raio máximo (mm) dos vértices com y entre y0 e y1. */
function raioEntre(tri: Float64Array, y0: number, y1: number): number {
  let r = 0;
  for (let i = 0; i < tri.length; i += 3) if (tri[i + 1]! >= y0 && tri[i + 1]! <= y1) r = Math.max(r, Math.hypot(tri[i]!, tri[i + 2]!));
  return r;
}

describe('orientar: rotação própria', () => {
  // tetraedro quiral (sem simetria de espelho) com as normais para fora: o volume com sinal só se mantém sem espelhar
  const A = [0, 0, 0], B = [3, 0, 0], C = [0, 2, 0], D = [0, 0, 1];
  const tetra = Float64Array.from([...A, ...C, ...B, ...A, ...B, ...D, ...A, ...D, ...C, ...B, ...C, ...D]);
  for (const modo of ['reto', 'inv'] as const) {
    it(`${modo}: o volume com sinal e as dimensões se mantêm; fundo em y = 0`, () => {
      const antes = propriedadesMassa(tetra);
      const { total } = orientar([tetra], modo);
      const depois = propriedadesMassa(total);
      expect(depois.volume).toBeCloseTo(antes.volume, 3);
      expect(antes.volume).toBeGreaterThan(0);
      expect(limites(total).min[1]).toBeCloseTo(0, 6);
      // as 3 dimensões trocam de eixo: x fica, y vira z (modo reto) ou z (inv)
      const c = limites(total);
      expect([c.max[0]! - c.min[0]!, c.max[1]! - c.min[1]!, c.max[2]! - c.min[2]!].sort()).toEqual([1, 2, 3].map((v) => expect.closeTo(v, 3)));
    });
  }

  it('o modo inv vira a peça de cabeça para baixo: o que estava em z máximo vai para y = 0', () => {
    // o ápice D (única ponta em z = 1) vai para y = 0; A, B e C (z = 0) ficam em y = 1
    const { total } = orientar([tetra], 'inv');
    const ys = Array.from({ length: total.length / 3 }, (_, k) => total[3 * k + 1]!);
    expect(ys.filter((y) => Math.abs(y) < 1e-6)).toHaveLength(3); // D aparece em 3 triângulos
    expect(ys.filter((y) => Math.abs(y - 1) < 1e-6)).toHaveLength(9);
  });
});

describe.skipIf(!temAcervo)('STL de física das peças do Thingiverse (acervo/modelagem/fisica/thingiverse)', () => {
  for (const p of PECAS_THINGIVERSE) {
    it(`${p.id}: o arquivo do acervo é a orientação de hoje da malha do autor, com volume positivo e fundo em y = 0`, () => {
      const gravado = fisica(p.id), novo = orientarPeca(p).total;
      expect(gravado.length).toBe(novo.length);
      let maior = 0;
      for (let i = 0; i < novo.length; i++) maior = Math.max(maior, Math.abs(gravado[i]! - novo[i]!));
      expect(maior).toBeLessThan(5e-6); // float32 do STL
      expect(propriedadesMassa(gravado).volume).toBeGreaterThan(0);
      expect(limites(gravado).min[1]).toBeCloseTo(0, 4);
    });
  }

  it('ponta: o contato é o fim estreito (y = 0) e o flange de encaixe no track (r de 5,3 a 8,3 mm) fica em cima', () => {
    for (const p of PECAS_THINGIVERSE.filter((x) => x.id.startsWith('bo-'))) {
      const t = fisica(p.id), topo = limites(t).max[1];
      expect(raioEntre(t, 0, 0.3), p.id).toBeLessThan(4.6); // GF: anel plano de 4,26 a 4,49; as outras, menos
      expect(raioEntre(t, topo - 0.5, topo), p.id).toBeGreaterThan(5.3);
    }
  });

  it('track: o assento da ponta (r 5,9 mm) fica embaixo, como no TR_135 do dump, e a altura bate com a Fandom', () => {
    for (const [id, altura] of [['tr-160', 16.0], ['tr-sr200', 20.0]] as const) {
      const t = fisica(id), c = limites(t);
      expect(raioEntre(t, 0, 1), id).toBeCloseTo(5.9, 1);
      expect(raioEntre(t, c.max[1] - 1, c.max[1]), id).toBeGreaterThan(8);
      expect(Math.abs(c.max[1] - altura)).toBeLessThan(0.05);
    }
  });

  it('LRF: corpo e borracha no mesmo quadro (a borracha passa do corpo), e a soma dos volumes é a do conjunto', () => {
    const p = peca('bo-lrf'), { total, partes } = orientarPeca(p);
    const [corpo, borracha] = partes.map((t) => propriedadesMassa(t).volume);
    expect(propriedadesMassa(total).volume).toBeCloseTo(corpo! + borracha!, 3);
    expect(limites(partes[1]!).min[1]).toBe(0); // a borracha toca o chão
    expect(limites(partes[0]!).min[1]).toBeGreaterThan(2.5); // o corpo fica ~2,8 mm acima do contato
    expect(limites(total).max[1]).toBeCloseTo(10.77, 1);
  });

  it('escala: a roda e a clear wheel têm o mesmo mm do dump (raio máximo dentro de 3% das equivalentes; Burn é a exceção de 7,7%)', () => {
    // o meteo, o vulcan, o counter, o divine e o bakushin do luanste caem a 0,978–1,017 do dump; as 6 peças novas ficam na faixa dos 44,8 a 48,8 mm
    // das rodas (e 37,5 a 39,3 mm das clear wheels), sem reescala
    for (
      const [id, dMin, dMax] of [
        ['mw-clay', 44, 46], ['mw-cyber', 44, 46], ['mw-khaosx', 47, 50], ['mw-mad', 45, 47], ['cw-gemios', 37, 40], ['cw-pisces', 37, 39]
      ] as const
    ) {
      const d = 2 * propriedadesMassa(fisica(id)).raioMax;
      expect(d, id).toBeGreaterThan(dMin);
      expect(d, id).toBeLessThan(dMax);
    }
  });
});
