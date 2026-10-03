// claude---(pilha-assento)
// A pilha por assento nos 4 beys reais: roda no hR, peças encostadas (sem flutuar) e a ponta encaixada no track.
import { beforeAll, describe, expect, it } from 'vitest';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EROSAO_CELULAS, erodir, folgaMinima } from '../../src/core/assento.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { geometriasDoBey, mapaDaPeca, pilhaDoBey } from '../../src/content/pilha-bey.ts';
import { RAIO_DA_BORDA_MM, fundoDaBorda } from '../../src/core/pilha-do-bey.ts'; // claude---(pilha-assento)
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
  const f = folgaMinima(erodir(mapaDaPeca(geos[a]!), k), erodir(mapaDaPeca(geos[b]!), k)); // claude---(sistema-4d) track opcional
  return f + (dy[b]! - dy[a]!) * 1000;
}

describe('pilha por assento: beys reais', () => {
  it('as 100 geometrias têm perfil gerado', () => { // claude---(beys-lote-a) claude---(beys-lote-b) claude---(sistema-4d) claude---(integra-modelos)
    expect(dados.geometrias.size).toBe(100);
    for (const g of dados.geometrias.values()) expect(g.perfil, g.id).toBeDefined();
  });

  // claude---(pilha-assento) hR da fonte = fundo da borda da roda (r ≥ 16 mm), não o do cubo (yMin)
  it('a ponta fica com o fundo em 0 e a roda com o fundo da borda no hR (alturaBase do BeySpec)', () => {
    for (const id of dados.beys.keys()) {
      const { hR, geos } = geometriasDoBey(id, dados);
      const dy = pilhaDoBey(id, dados);
      expect(geos.ponta.yMin + dy.ponta).toBeCloseTo(0, 12);
      expect(fundoDaBorda(mapaDaPeca(geos.roda)) / 1000 + dy.roda).toBeCloseTo(hR, 12);
      expect(compilarBey(id, dados).roda.alturaBase).toBe(hR);
    }
  });

  it('Δborda (fundo da borda − yMin): Storm 0,50, Libra 1,80, Meteo e Rock 0 mm, o mesmo para limiares de 16 a 20 mm', () => {
    const esperado: Record<string, number> = {
      'storm-pegasus-105rf': 0.5, 'flame-libra-t125es': 1.8, 'meteo-l-drago-lw105lf': 0, 'rock-leone-145wb': 0,
    };
    expect(RAIO_DA_BORDA_MM).toBe(16);
    for (const [id, d] of Object.entries(esperado)) {
      const roda = geometriasDoBey(id, dados).geos.roda;
      for (const r of [16, 18, 20]) expect(fundoDaBorda(mapaDaPeca(roda), r) - roda.yMin * 1000, `${id} r ${r}`).toBeCloseTo(d, 2);
      // a 22 mm a Meteo já sobe 0,26 mm (a borda dela é mais estreita)
    }
  });

  it('track × roda, roda × clear wheel e (clear wheel ou roda) × face encostam: folga 0 com a erosão do assento', () => {
    for (const id of dados.beys.keys()) {
      // claude---(sistema-4d) fundo 4D: a ponta faz o papel do track (o hR do dado a põe encostada na roda)
      const temTrack = dados.beys.get(id)!.pecas.track !== undefined;
      expect(folga(id, temTrack ? 'track' : 'ponta', 'roda', EROSAO_CELULAS), id).toBeCloseTo(0, temTrack ? 6 : 2);
      expect(folga(id, 'roda', 'clearWheel', EROSAO_CELULAS), id).toBeCloseTo(0, 6);
      const face = Math.min(folga(id, 'clearWheel', 'face', EROSAO_CELULAS), folga(id, 'roda', 'face', EROSAO_CELULAS));
      expect(face, id).toBeCloseTo(0, 6);
    }
  });

  it('nada flutua: a ponta entra no track (folga crua negativa) em todos os beys', () => {
    for (const id of dados.beys.keys()) {
      if (dados.beys.get(id)!.pecas.track === undefined) continue; // claude---(sistema-4d) fundo 4D: não há track
      const f = folga(id, 'ponta', 'track', 0);
      console.log(`${id}: ponta × track, folga crua ${f.toFixed(2)} mm`);
      expect(f, id).toBeLessThan(0);
    }
  });
});
