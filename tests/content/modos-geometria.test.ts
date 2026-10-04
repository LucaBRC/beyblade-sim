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
] as const;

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

  it('geometria que não existe é erro com o bey e o modo', async () => {
    const dados = await carregarDadosNode(raiz);
    const bey = dados.beys.get('kreis-cygnus-145wd')!;
    const falso = { ...bey, modos: [bey.modos![0]!, { id: 'x', nome: 'X', geometriaDaRoda: 'mw-nao-existe' }] };
    const outros = new Map(dados.beys); outros.set(bey.id, falso);
    expect(() => compilarBey(bey.id, { ...dados, beys: outros }, 'x')).toThrow(/kreis-cygnus-145wd.*'x'.*mw-nao-existe/);
  });
});
