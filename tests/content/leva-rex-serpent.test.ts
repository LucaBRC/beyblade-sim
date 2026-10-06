// claude---(leva-rex-serpent)
// Nightmare Rex SW145SD, Poison Serpent SW145SD e as peças do Cyclone Herculeo (sem bey: a ponta F do combo 105F não está no jogo):
// tipo e sentido da Fandom, massa = soma das peças publicadas, a base do Codex distinta do SW145 do dump, e o encaixe da montagem do Codex.
import { beforeAll, describe, expect, it } from 'vitest';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolver } from '../../src/content/carregar.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { geometriasDoBey, pilhaDoBey } from '../../src/content/pilha-bey.ts';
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

  it('o track do Poison Serpent é a base do Codex (geometria própria), não o TR_SW145 do dump do Rex', () => {
    expect(dados.tracks.get('sw145')!.geometria).toBe('tr-sw145');
    expect(dados.tracks.get('sw145-serpent')!.geometria).toBe('tr-sw145-serpent');
    expect(dados.beys.get('nightmare-rex-sw145sd')!.pecas.track).toBe('sw145');
    expect(dados.beys.get('poison-serpent-sw145sd')!.pecas.track).toBe('sw145-serpent');
    expect(dados.tracks.get('sw145')!.massa.si).toBe(dados.tracks.get('sw145-serpent')!.massa.si); // as duas são o SW145 (4,2 g)
  });

  it('Serpent: face, anel e base ficam onde a montagem do Codex os pôs em relação à roda (fundo da roda − fundo da peça)', () => {
    const id = 'poison-serpent-sw145sd', b = dados.beys.get(id)!;
    const { geos } = geometriasDoBey(id, dados), dy = pilhaDoBey(id, dados);
    const sob = (v: NonNullable<typeof b.faceSobARoda>, g: typeof geos.roda, d: number) => (geos.roda.yMin + dy.roda - g.yMin - d) * 1000;
    expect(sob(b.faceSobARoda!, geos.face, dy.face)).toBeCloseTo(resolver(b.faceSobARoda!, 'x', dados.tuning) * 1000, 6);
    expect(sob(b.clearWheelSobARoda!, geos.clearWheel, dy.clearWheel)).toBeCloseTo(resolver(b.clearWheelSobARoda!, 'x', dados.tuning) * 1000, 6);
    expect(sob(b.trackSobARoda!, geos.track!, dy.track!)).toBeCloseTo(resolver(b.trackSobARoda!, 'x', dados.tuning) * 1000, 6);
    // os números da montagem: face 4,916 mm, anel 6,616 mm acima do fundo da roda; a base 4,561 mm abaixo (a haste entra na roda)
    expect(dy.face - dy.roda).toBeCloseTo(4.916e-3, 6);
    expect(dy.clearWheel - dy.roda).toBeCloseTo(6.616e-3, 6);
    expect(dy.roda - dy.track!).toBeCloseTo(4.561e-3, 6);
  });

  it('Herculeo: face, anel e roda estão nos dados (massas da Fandom) e nenhum bey as usa', () => {
    expect(dados.faces.get('herculeo')!.massa.si * 1000).toBeCloseTo(1.0, 9);
    expect(dados.clearWheels.get('herculeo')!.massa.si * 1000).toBeCloseTo(2.8, 9);
    expect(dados.metalWheels.get('cyclone')!.massa.si * 1000).toBeCloseTo(32.6, 9);
    for (const b of dados.beys.values()) {
      expect([b.pecas.face, b.pecas.clearWheel, b.pecas.metalWheel]).not.toContain('herculeo');
      expect(b.pecas.metalWheel).not.toBe('cyclone');
    }
  });
});
