// claude---(sistema-4d)
// O Gravity Destroyer é dual-spin: o modo escolhe o lado do giro no lançamento; peças, massa e inércia ficam.
import { describe, it, expect } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const dados = await carregarDadosNode();
const ID = 'gravity-destroyer-ad145wd';

describe('Gravity Destroyer dual-spin', () => {
  it('direita e esquerda compilam com o giro de sinal oposto e o resto igual', () => {
    expect(dados.beys.get(ID)?.modos?.map((m) => m.id)).toEqual(['direita', 'esquerda']);
    const d = compilarBey(ID, dados, 'direita'), e = compilarBey(ID, dados, 'esquerda');
    expect([compilarBey(ID, dados).sentido, d.sentido, e.sentido]).toEqual([1, 1, -1]);
    expect({ ...e, sentido: 1 }).toEqual(d);
  });
});
