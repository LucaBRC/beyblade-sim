// claude---(leva-rex-serpent)
// Nightmare Rex SW145SD, Poison Serpent SW145SD e as peças do Cyclone Herculeo (sem bey: a ponta F do combo 105F não está no jogo):
// tipo e sentido da Fandom, massa = soma das peças publicadas, o track do Serpent é o do Rex (a base do Codex só no glb) e o encaixe de face e anel pela
// montagem do Codex.
import { beforeAll, describe, expect, it } from 'vitest';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { folgaMinima } from '../../src/core/assento.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { geometriasDoBey, mapaDaPeca, pilhaDoBey } from '../../src/content/pilha-bey.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
let dados: Dados;
beforeAll(async () => {
  dados = await carregarDadosNode(raiz);
  expect(dados.erros).toEqual([]);
});

describe('leva Rex / Herculeo / Serpent', () => {
  it('Nightmare Rex e Poison Serpent: Balance, giro à direita, SD no SW145; massa = Fandom (41,34 e 38,5 g)', () => {
    const rex = dados.beys.get('nightmare-rex-sw145sd')!, serp = dados.beys.get('poison-serpent-sw145sd')!;
    for (const b of [rex, serp]) {
      expect(b.tipo).toBe('equilibrio');
      expect(b.sentido).toBe('direita');
      expect(b.pecas.tip).toBe('sd');
      expect(b.fonteTipo.ref).toMatch(/^https:\/\/beyblade\.fandom\.com\/wiki\//);
    }
    expect(compilarBey(rex.id, dados).massa * 1000).toBeCloseTo(1.0 + 2.73 + 32.81 + 4.2 + 0.6, 6);
    expect(compilarBey(serp.id, dados).massa * 1000).toBeCloseTo(1.0 + 2.9 + 29.8 + 4.2 + 0.6, 6);
  });

  it('o track do Poison Serpent é o TR_SW145 do dump, o mesmo do Rex (a base do Codex só vale no glb): mesma ponta, mesmo track, hR e folga na mesma faixa',
    () => {
    expect(dados.tracks.has('sw145-serpent')).toBe(false);
    expect(dados.tracks.get('sw145')!.geometria).toBe('tr-sw145');
    const rex = dados.beys.get('nightmare-rex-sw145sd')!, serp = dados.beys.get('poison-serpent-sw145sd')!;
    expect(serp.pecas.track).toBe(rex.pecas.track);
    expect(serp.pecas.tip).toBe(rex.pecas.tip);
    expect(serp.trackSobARoda).toBeUndefined();
    const folga = (id: string): number => {
      const { geos } = geometriasDoBey(id, dados), dy = pilhaDoBey(id, dados);
      return folgaMinima(mapaDaPeca(geos.ponta), mapaDaPeca(geos.track!)) + (dy.track! - dy.ponta!) * 1000;
    };
    for (const id of [rex.id, serp.id]) { // a folga crua ponta × track dos beys com STL: −3,10 a −3,69 mm
      expect(folga(id), id).toBeGreaterThan(-3.69);
      expect(folga(id), id).toBeLessThan(-3.1);
    }
    // mesma altura de centro de massa: não fica 2,4 mm mais baixo
    expect(Math.abs(compilarBey(serp.id, dados).l - compilarBey(rex.id, dados).l) * 1000).toBeLessThan(0.2);
  });

  it('Serpent: face e anel ficam onde a montagem do Codex os pôs em relação à roda (fundo da roda − fundo da peça)', () => {
    const id = 'poison-serpent-sw145sd';
    const dy = pilhaDoBey(id, dados);
    expect(dy.face - dy.roda).toBeCloseTo(4.916e-3, 6); // face 4,916 mm e anel 6,616 mm acima do fundo da roda
    expect(dy.clearWheel - dy.roda).toBeCloseTo(6.616e-3, 6);
  });

  it('Herculeo: face, anel e roda estão nos dados (massas da Fandom) e o Cyclone Herculeo 105F as usa', () => {
    expect(dados.faces.get('herculeo')!.massa.si * 1000).toBeCloseTo(1.0, 9);
    expect(dados.clearWheels.get('herculeo')!.massa.si * 1000).toBeCloseTo(2.8, 9);
    expect(dados.metalWheels.get('cyclone')!.massa.si * 1000).toBeCloseTo(32.6, 9);
    // claude---(juntar-6) o combo é o Hasbro BB-94 (105F). claude---(metal-c) a exclusividade deixou de valer com as levas metal: o Cyclone Aquario, o
    // Hell, o Spiral e o Vulcan Herculeo e o Tornado Horuseus usam essas peças de propósito; o que vale é o 105F usar as três
    expect(dados.beys.get('cyclone-herculeo-105f')!.pecas).toMatchObject({ face: 'herculeo', clearWheel: 'herculeo', metalWheel: 'cyclone' });
  });
});
