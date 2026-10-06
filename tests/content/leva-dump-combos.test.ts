// claude---(leva-dump-combos)
// Samurai Ifrit W145CF, Bakushin Susanow 90WF e Counter Leone D125B: a massa do bey é a soma publicada (Fandom), o tipo é o oficial, e as
// peças sem bey (Jade Jupiter, Dark Gasher, Earth Virgo) carregam com a massa publicada e sem bey de origem.
import { describe, expect, it } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { SEM_BEY_LEVA_DUMP_COMBOS } from './pecas-sem-bey.ts';
import { IDS_METAL_A } from '../ids-metal-a.ts'; // claude---(metal-a)

const dados = await carregarDadosNode();

describe('leva dump-combos: os 3 beys', () => {
  const casos: [string, number, string, string][] = [
    ['samurai-ifrit-w145cf', 41.7, 'ataque', 'Samurai Ifrit W145CF: 1,2 + 30,4 + 5,4 + 2,2 + 2,5 g (a infobox da Fandom dá 41,7 g)'],
    ['bakushin-susanow-90wf', 38.1, 'ataque', 'Bakushin Susanow 90WF: 1,0 + 3,3 + 32,3 + 0,9 + 0,6 g'],
    ['counter-leone-d125b', 35.5, 'defesa', 'Counter Leone D125B: 1,0 + 3,0 + 29,2 + 1,7 + 0,6 g'],
  ];
  for (const [id, massa, tipo, nota] of casos) {
    it(`${id}: ${nota}`, () => {
      expect(dados.erros).toEqual([]);
      const b = dados.beys.get(id)!;
      expect(b.tipo).toBe(tipo);
      expect(b.sentido).toBe('direita');
      expect(compilarBey(id, dados).massa * 1000).toBeCloseTo(massa, 6);
    });
  }

  it('Samurai Ifrit é o Crystal Up: o metal (Warrior Wheel) no encaixe de metal e o cristal (Element Wheel) no de plástico', () => {
    const p = dados.beys.get('samurai-ifrit-w145cf')!.pecas;
    expect(p).toMatchObject({ metalWheel: 'ifrit', clearWheel: 'samurai', track: 'w145', tip: 'cf' });
    // a massa do metal (30,4 g) é a maior do bey e a do cristal (5,4 g) a de uma clear wheel
    expect(dados.metalWheels.get('ifrit')!.massa.si * 1000).toBeCloseTo(30.4, 6);
    expect(dados.clearWheels.get('samurai')!.massa.si * 1000).toBeCloseTo(5.4, 6);
  });
});

describe('leva dump-combos: peças sem bey', () => {
  const massas: Record<string, Record<string, number>> = {
    face: { jupiter: 1, virgo: 1 },
    clearWheel: { jupiter: 3.1, virgo: 2.8 },
    metalWheel: { jade: 39.2 },
    track: {},
    tip: {},
  };
  // claude---(metal-c) as peças do dump-combos que a trilha metal-c juntou em beys (Rock Gasher DF145WB, Spiral Herculeo/Tempo S130, Rock Aquario 125SF)
  const juntadas: Record<string, Record<string, number>> = { face: { gasher: 1 }, clearWheel: { gasher: 3.1 }, track: { s130: 3.3 }, tip: { sf: 0.6 } };
  const mapas = { face: dados.faces, clearWheel: dados.clearWheels, metalWheel: dados.metalWheels, track: dados.tracks, tip: dados.tips } as const;
  for (const encaixe of Object.keys(massas) as (keyof typeof mapas)[]) {
    it(`${encaixe}: a lista de peças sem bey é a que carrega, com a massa da Fandom, e nenhum bey de fábrica a usa`, () => {
      expect([...SEM_BEY_LEVA_DUMP_COMBOS[encaixe]].sort()).toEqual(Object.keys(massas[encaixe]!).sort());
      for (const [id, g] of Object.entries(massas[encaixe]!)) {
        expect(mapas[encaixe].get(id)!.massa.si * 1000, id).toBeCloseTo(g, 6);
        // claude---(metal-a) o Earth Virgo T125ES e o Earth Cancer DF145ES (trilha metal-a) passaram a usar o virgo e o gasher: só eles
        expect([...dados.beys.values()].filter((b) => b.pecas[encaixe] === id && !IDS_METAL_A.includes(b.id)), id).toEqual([]);
      }
    });
  }

  it('as peças que viraram bey (metal-c) mantêm a massa da Fandom', () => { // claude---(metal-c)
    const mapa = { face: dados.faces, clearWheel: dados.clearWheels, track: dados.tracks, tip: dados.tips } as const;
    for (const [encaixe, pecas] of Object.entries(juntadas) as [keyof typeof mapa, Record<string, number>][])
      for (const [id, g] of Object.entries(pecas)) expect(mapa[encaixe].get(id)!.massa.si * 1000, id).toBeCloseTo(g, 6);
  });

  it('a SF é plana de r ≈ 1 mm (a face da BO_SF, a mesma da F:D) e o S130 tem 13 mm de altura', () => {
    const sf = dados.tips.get('sf')!;
    expect(sf.forma).toBe('flat');
    expect('min' in sf.raio ? [sf.raio.min * 1000, sf.raio.max * 1000] : []).toEqual([0.97, 1.03]);
    expect(dados.tracks.get('s130')!.altura.si * 1000).toBeCloseTo(13.0, 6);
  });
});
