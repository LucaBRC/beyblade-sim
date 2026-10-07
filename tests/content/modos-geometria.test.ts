// claude---(modos-assets) modos que põem a roda em outra pose (geometriaDaRoda): mesma massa, outra forma. Os 6 beys dos STL do
// dono com a pose do 2º modo em STL de física (acervo/modelagem/fisica/<bey>/): o contorno muda, a massa não.
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import type { BeySpec } from '../../src/sim/bey-spec.ts';

const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const prontas = existsSync(join(raiz, 'data', 'geometria', 'mw-kreis-ataque.gerado.ts'));

const CASOS = [
  ['kreis-cygnus-145wd', 'defesa', 'ataque'],
  ['flash-sagittario-230wd', 'stamina', 'ataque'],
  ['phantom-orion-b-d', 'stamina', 'ataque'],
  ['duo-uranus-230wd', 'stamina', 'ataque'],
  ['death-quetzalcoatl-125rdf', 'ataque', 'defesa'],
  ['omega-dragonis-85xf', 'assault', 'barrage'],
  ['fusion-hades-ad145swd', 'balance', 'defesa'], // claude---(modos-malhas)
  ['fang-leone-130w2d', 'defesa', 'counter'], // claude---(modos-malhas)
  ['fang-leone-w105r2f', 'defesa', 'counter'], // claude---(modos-malhas)
] as const;

/** claude---(modos-malhas) Altura média (m, acima do fundo da ponta) das amostras de borracha do contorno, e quantas são. */
function borracha(b: BeySpec): { y: number; n: number } {
  let s = 0, n = 0;
  for (const f of b.contorno) for (const m of f.materiais) if (m === 'borracha') { s += (f.y0 + f.y1) / 2; n++; }
  return { y: n > 0 ? s / n : 0, n };
}

/** Fração das células (faixa × ângulo) em que o raio muda mais de 0,1 mm: o frame virado muda a altura do perfil, não só o de fora. */
function celulasQueMudam(a: BeySpec, b: BeySpec): number {
  expect(b.contorno.length).toBe(a.contorno.length);
  let dif = 0, tot = 0;
  a.contorno.forEach((f, i) => f.raios.forEach((r, k) => { tot++; if (Math.abs(r - b.contorno[i]!.raios[k]!) > 1e-4) dif++; }));
  return dif / tot;
}

describe.skipIf(!prontas)('modos com a roda em outra pose', () => {
  it.each(CASOS)('%s: o 1º modo é a spec sem modo; o 2º muda a forma e mantém a massa', async (id, primeiro, segundo) => {
    const dados = await carregarDadosNode(raiz);
    expect(dados.erros).toEqual([]);
    expect(dados.beys.get(id)!.modos!.map((m) => m.id)).toEqual([primeiro, segundo]);
    const a = compilarBey(id, dados, primeiro), b = compilarBey(id, dados, segundo);
    expect(compilarBey(id, dados)).toEqual(a);
    expect(b.massa).toBe(a.massa);
    expect(b.sentido).toBe(a.sentido);
    expect(b.ponta).toEqual(a.ponta);
    // a pose nova muda o contorno (o Duo, o menor: ~10% das células); a pilha é a mesma, então as faixas casam
    expect(b.contorno.map((f) => f.y0)).toEqual(a.contorno.map((f) => f.y0));
    expect(celulasQueMudam(a, b)).toBeGreaterThan(0.05);
  });

  // claude---(modos-malhas) Fandom (Fusion_Wheel_-_Fusion): "In Defense Mode, the Rubber Frame is positioned on top". A borracha do contorno sobe a altura
  // do frame de metal (7,511 mm) e continua do mesmo tamanho; sem a borrachaStl própria, a Defesa sairia toda de metal
  it('Fusion na Defesa: a borracha do contorno sobe ~7,5 mm, do mesmo tamanho', async () => {
    const dados = await carregarDadosNode(raiz);
    const a = borracha(compilarBey('fusion-hades-ad145swd', dados, 'balance')), b = borracha(compilarBey('fusion-hades-ad145swd', dados, 'defesa'));
    expect(a.n).toBeGreaterThan(0);
    expect(b.n / a.n).toBeGreaterThan(0.8);
    expect(b.n / a.n).toBeLessThan(1.25);
    expect(b.y - a.y).toBeGreaterThan(6e-3);
    expect(b.y - a.y).toBeLessThan(9e-3);
  });

  // claude---(modos-malhas) Diablo no UB: o frame virado desce 3,214 mm abaixo do fundo do core (yMin < 0 na geometria). A pilha é a de fábrica
  // (o hR é o do core), então a roda ganha fatias de metal embaixo; o ponto mais baixo do bey continua a ponta (y = 0)
  it('Diablo no UB: fatias de metal novas embaixo (fundo a ~9,5 mm), mesma massa, nada abaixo da ponta', async () => {
    const dados = await carregarDadosNode(raiz);
    expect(dados.geometrias.get('mw-diablo-ub')!.yMin).toBeLessThan(-3e-3);
    const a = compilarBey('diablo-nemesis-x-d', dados, 'ataque-xf'), b = compilarBey('diablo-nemesis-x-d', dados, 'ub');
    expect(b.massa).toBe(a.massa);
    const fundoDoMetal = (s: BeySpec): number => Math.min(...s.contorno.filter((f) => f.materiais.includes('metal')).map((f) => f.y0));
    // fatias de 1 mm: o core (12,715 mm) cai na de 12–13 e o frame do UB (9,5 mm) na de 9–10
    expect(fundoDoMetal(a)).toBeCloseTo(12e-3, 6);
    expect(fundoDoMetal(b)).toBeCloseTo(9e-3, 6);
    // as fatias do bey são as mesmas (o X:D já cobre essa altura); as de 9 a 12 mm passam a ter metal
    const metalEntre = (s: BeySpec): number => s.contorno.filter((f) => f.y0 >= 8.9e-3 && f.y1 <= 12.1e-3 && f.materiais.includes('metal')).length;
    expect(metalEntre(a)).toBe(0);
    expect(metalEntre(b)).toBe(3);
    for (const s of [a, b]) expect(Math.min(...s.contorno.map((f) => f.y0))).toBeGreaterThanOrEqual(0);
  });

  it('geometria que não existe é erro com o bey e o modo', async () => {
    const dados = await carregarDadosNode(raiz);
    const bey = dados.beys.get('kreis-cygnus-145wd')!;
    const falso = { ...bey, modos: [bey.modos![0]!, { id: 'x', nome: 'X', geometriaDaRoda: 'mw-nao-existe' }] };
    const outros = new Map(dados.beys); outros.set(bey.id, falso);
    expect(() => compilarBey(bey.id, { ...dados, beys: outros }, 'x')).toThrow(/kreis-cygnus-145wd.*'x'.*mw-nao-existe/);
  });
});

// claude---(modos-malhas) Meteo: o modo só gira a roda contra a ring (giroDaRoda 180° = 60° pela simetria), nos 5 beys;
// o 1º modo é o do jogo (a pose da ring de cada um)
const METEO = [
  ['meteo-l-drago-lw105lf', 'rapid-hit', 'assault'],
  ['meteo-l-drago-lw105lf-v2', 'rapid-hit', 'assault'],
  ['ultimate-meteo-l-drago-assault-85xf', 'assault', 'rapid-hit'],
  ['ultimate-meteo-l-drago-assault-85xf-bb123', 'assault', 'rapid-hit'],
  ['ultimate-meteo-l-drago-assault-85xf-supreme', 'assault', 'rapid-hit'],
] as const;

describe.skipIf(!prontas)('Meteo: a roda girada contra a ring', () => {
  it.each(METEO)('%s: %s é a spec sem modo; %s muda o contorno e mantém massa e I3', async (id, primeiro, segundo) => {
    const dados = await carregarDadosNode(raiz);
    expect(dados.beys.get(id)!.modos!.map((m) => m.id)).toEqual([primeiro, segundo]);
    const a = compilarBey(id, dados, primeiro), b = compilarBey(id, dados, segundo);
    expect(compilarBey(id, dados)).toEqual(a);
    expect(b.massa).toBe(a.massa);
    expect(b.I3).toBeCloseTo(a.I3, 12);
    expect(celulasQueMudam(a, b)).toBeGreaterThan(0.05);
  });
});

