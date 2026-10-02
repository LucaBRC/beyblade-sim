// claude---(pipeline-malhas)
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, resolve } from 'node:path';
import { ACERVO, FONTES, carregarTriangulos } from '../../pipeline/fontes.ts';
import { geometriaDe } from '../../pipeline/geometria.ts';
import type { Geometria } from '../../src/content/formatos-gerados.ts';

/** Massa real de cada peça, g. */
const MASSA_G: Record<string, number> = {
  'mw-storm': 30.4, 'mw-meteo': 28.3, 'mw-rock': 31.4, 'mw-flame': 32.5,
  'cw-pegasus': 2.9, 'cw-l-drago-ii': 6.0, 'cw-leone': 3.0, 'cw-libra': 3.0,
  'fo-pegasus': 1.0, 'fo-l-drago': 1.0, 'fo-leone': 1.0, 'fo-libra': 1.0,
  'tr-105': 1.1, 'tr-lw105': 1.5, 'tr-145': 1.4, 'tr-t125': 1.7,
  'bo-lf': 0.7, 'bo-wb': 0.6, 'bo-es': 1.0, 'bo-rf': 0.8,
};

/**
 * Tolerância do centroide em x e z, mm. A malha do MW_Storm tem o centroide de volume em
 * (-0,97, -0,52) mm mesmo com a caixa centrada em 0: é assimetria real da malha, não erro do cálculo.
 */
const TOL_CENTRO_MM: Record<string, number> = { 'mw-storm': 1.1 };

const temAcervo = existsSync(ACERVO);
const memo = new Map<string, Geometria>();
/** Calcula sob demanda (só dentro dos `it`, para o skip valer sem acervo). */
const medida = (id: string): Geometria => {
  if (!memo.has(id)) {
    const f = FONTES.find((x) => x.id === id)!;
    memo.set(id, geometriaDe(f, carregarTriangulos(f)));
  }
  return memo.get(id)!;
};
const gerado = async (id: string): Promise<Geometria> =>
  (await import(pathToFileURL(resolve(join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', 'data', 'geometria', `${id}.gerado.ts`))).href)).default;

describe.skipIf(!temAcervo)('geometrias geradas a partir do acervo', () => {
  it('a lista cobre as 20 peças com massa conhecida', () => {
    expect(FONTES.map((f) => f.id).sort()).toEqual(Object.keys(MASSA_G).sort());
  });

  for (const f of FONTES) {
    describe(f.id, () => {
      it('densidade plausível para o material', () => {
        const g = medida(f.id);
        const rho = MASSA_G[f.id]! / (g.volume * 1e6); // g/cm³
        const metal = f.id.startsWith('mw-');
        expect(rho).toBeGreaterThanOrEqual(metal ? 4.5 : 0.7);
        expect(rho).toBeLessThanOrEqual(metal ? 7.5 : 1.6);
      });

      it('eixo de giro é Y: centroide perto de x=z=0, base em yMin≈0 e y dentro da caixa', () => {
        const g = medida(f.id);
        const tol = (TOL_CENTRO_MM[f.id] ?? 0.5) * 1e-3;
        expect(Math.abs(g.centro.x)).toBeLessThan(tol);
        expect(Math.abs(g.centro.z)).toBeLessThan(tol);
        expect(g.yMin).toBeGreaterThanOrEqual(-3e-3);
        expect(g.centro.y).toBeGreaterThanOrEqual(g.yMin);
        expect(g.centro.y).toBeLessThanOrEqual(g.yMax);
      });

      it('tensor de inércia é físico (positivo e respeita a desigualdade triangular)', () => {
        const g = medida(f.id);
        const { xx, yy, zz } = g.inerciaPorDensidade;
        expect(Math.min(xx, yy, zz)).toBeGreaterThan(0);
        expect(xx + yy).toBeGreaterThan(zz);
        expect(yy + zz).toBeGreaterThan(xx);
        expect(xx + zz).toBeGreaterThan(yy);
      });

      it('arquivo data/geometria está em dia com o acervo', async () => {
        const g = medida(f.id);
        const e = await gerado(f.id);
        expect(e.id).toBe(g.id);
        expect(e.origem).toBe(g.origem);
        for (const k of ['volume', 'yMin', 'yMax', 'raioMax'] as const) {
          expect(Math.abs(e[k] - g[k])).toBeLessThanOrEqual(1e-9 * Math.abs(g[k]) + 1e-15);
        }
        expect(Math.abs(e.inerciaPorDensidade.yy - g.inerciaPorDensidade.yy)).toBeLessThanOrEqual(1e-9 * g.inerciaPorDensidade.yy);
        expect(Math.abs(e.centro.y - g.centro.y)).toBeLessThanOrEqual(1e-9 * g.centro.y);
      });
    });
  }

  it('a RF (STL imprimível) tem o tamanho medido no Fandom (15,82 × 11,09 mm) com folga', () => {
    const g = medida('bo-rf');
    expect((g.yMax - g.yMin) * 1e3).toBeCloseTo(11.09, 0); // ±0,5 mm
    expect(g.raioMax * 2e3).toBeGreaterThan(15.82 * 0.95);
    expect(g.raioMax * 2e3).toBeLessThan(15.82 * 1.05);
  });
});
