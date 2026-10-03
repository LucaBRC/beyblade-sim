// claude---(pilha-assento)
// A pilha por assento nos 4 beys reais: roda no hR, peças encostadas (sem flutuar) e a ponta encaixada no track.
import { beforeAll, describe, expect, it } from 'vitest';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EROSAO_CELULAS, erodir, folgaMinima } from '../../src/core/assento.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { geometriasDoBey, mapaDaPeca, pilhaDoBey } from '../../src/content/pilha-bey.ts';
import type { PecaDaPilha } from '../../src/content/pilha-bey.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
let dados: Dados;
beforeAll(async () => {
  dados = await carregarDadosNode(raiz);
  expect(dados.erros).toEqual([]);
});

/** folga (mm) entre o topo de `a` e o fundo de `b`, já na pilha, com erosão k */
function folga(id: string, a: PecaDaPilha, b: PecaDaPilha, k: number): number {
  const { geos } = geometriasDoBey(id, dados);
  const dy = pilhaDoBey(id, dados);
  const f = folgaMinima(erodir(mapaDaPeca(geos[a]), k), erodir(mapaDaPeca(geos[b]), k));
  return f + (dy[b] - dy[a]) * 1000;
}

describe('pilha por assento: beys reais', () => {
  it('as 20 geometrias têm perfil gerado', () => {
    expect(dados.geometrias.size).toBe(20);
    for (const g of dados.geometrias.values()) expect(g.perfil, g.id).toBeDefined();
  });

  it('a ponta fica com o fundo em 0 e a roda com o fundo no hR (alturaBase do BeySpec)', () => {
    for (const id of dados.beys.keys()) {
      const { hR, geos } = geometriasDoBey(id, dados);
      const dy = pilhaDoBey(id, dados);
      expect(geos.ponta.yMin + dy.ponta).toBeCloseTo(0, 12);
      expect(geos.roda.yMin + dy.roda).toBeCloseTo(hR, 12);
      expect(compilarBey(id, dados).roda.alturaBase).toBe(hR);
    }
  });

  it('track × roda, roda × clear wheel e (clear wheel ou roda) × face encostam: folga 0 com a erosão do assento', () => {
    for (const id of dados.beys.keys()) {
      expect(folga(id, 'track', 'roda', EROSAO_CELULAS), id).toBeCloseTo(0, 6);
      expect(folga(id, 'roda', 'clearWheel', EROSAO_CELULAS), id).toBeCloseTo(0, 6);
      const face = Math.min(folga(id, 'clearWheel', 'face', EROSAO_CELULAS), folga(id, 'roda', 'face', EROSAO_CELULAS));
      expect(face, id).toBeCloseTo(0, 6);
    }
  });

  it('nada flutua: a ponta entra no track (folga crua negativa) em todos os beys', () => {
    for (const id of dados.beys.keys()) {
      const f = folga(id, 'ponta', 'track', 0);
      console.log(`${id}: ponta × track, folga crua ${f.toFixed(2)} mm`);
      expect(f, id).toBeLessThan(0);
    }
  });
});
