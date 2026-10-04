// claude---(consertos-pequenos)
import { describe, expect, it } from 'vitest';
import { filaDeRetratos } from '../../src/tools/visao/selecao/fila-retratos.ts';

describe('fila de retratos da seleção', () => {
  const ids = ['a', 'b', 'combo-1', 'c', 'combo-2'];
  it('os combos vão na frente, cada grupo na ordem de entrada', () => {
    expect(filaDeRetratos(ids, new Set())).toEqual(['combo-1', 'combo-2', 'a', 'b', 'c']);
  });
  it('quem já tem foto fica fora', () => {
    expect(filaDeRetratos(ids, new Set(['a', 'combo-2']))).toEqual(['combo-1', 'b', 'c']);
  });
  it('com 46 de fábrica, o combo é o primeiro da fila', () => {
    const fabrica = Array.from({ length: 46 }, (_, i) => `bey-${i}`);
    expect(filaDeRetratos([...fabrica, 'combo-9'], new Map())[0]).toBe('combo-9');
  });
});
