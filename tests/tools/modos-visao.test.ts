// claude---(sistema-4d) o modo de cada lado na batalha (tecla K / Shift+K).
import { describe, expect, it } from 'vitest';
import type { Bey } from '../../src/content/tipos.ts';
import { ModosDaBatalha } from '../../src/tools/visao/modos-visao.ts';

const bey = (id: string, modos?: Bey['modos']) => ({ id, ...(modos ? { modos } : {}) }) as unknown as Bey;
const dados = {
  beys: new Map<string, Bey>([
    ['dual', bey('dual', [{ id: 'direita', nome: 'Direita' }, { id: 'esquerda', nome: 'Esquerda', sentido: 'esquerda' }])],
    ['comum', bey('comum')],
  ]),
};

describe('ModosDaBatalha', () => {
  it('começa no padrão, K cicla dando a volta, e o HUD mostra o nome', () => {
    const m = new ModosDaBatalha();
    expect(m.para(['dual', 'comum'])).toEqual([undefined, undefined]);
    expect(m.nomes(dados, ['dual', 'comum'])).toEqual(['Direita', '']);
    expect(m.ciclar(0, dados, 'dual')).toBe(true);
    expect(m.para(['dual', 'comum'])).toEqual(['esquerda', undefined]);
    expect(m.nomes(dados, ['dual', 'comum'])).toEqual(['Esquerda', '']);
    m.ciclar(0, dados, 'dual');
    expect(m.para(['dual', 'comum'])[0]).toBe('direita');
  });

  it('bey sem modos: K não faz nada (sem relançar); trocar de bey volta ao padrão', () => {
    const m = new ModosDaBatalha();
    expect(m.ciclar(1, dados, 'comum')).toBe(false);
    m.ciclar(0, dados, 'dual');
    expect(m.para(['comum', 'comum'])).toEqual([undefined, undefined]);
    expect(m.para(['dual', 'comum'])).toEqual([undefined, undefined]);
  });
});
