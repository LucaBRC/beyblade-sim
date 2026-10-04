// claude---(arenas-codex)
import { describe, expect, it } from 'vitest';
import { proximoEstadio, estadioDaUrl } from '../../src/tools/visao/ciclo-estadio.ts';

describe('ciclo dos estádios da batalha', () => {
  const ids = ['estadio-ikpoo-modular', 'estadio-cardavid3234', 'lab-padrao', 'lab-extra']; // claude---(estadios-ajuste)
  it('começa no BB-10, prioriza o padrão e preserva a ordem dos demais ids', () => {
    let atual = 'bb10';
    const ciclo = Array.from({ length: 5 }, () => (atual = proximoEstadio(atual, ids)));
    expect(ciclo).toEqual(['lab-padrao', 'estadio-ikpoo-modular', 'estadio-cardavid3234', 'lab-extra', 'bb10']);
    expect(ids).toEqual(['estadio-ikpoo-modular', 'estadio-cardavid3234', 'lab-padrao', 'lab-extra']);
  });
  it('suporta lista vazia, id desconhecido e ids repetidos', () => {
    expect(proximoEstadio('bb10', [])).toBe('bb10');
    expect(proximoEstadio('ausente', ids)).toBe('bb10');
    expect(proximoEstadio('lab-padrao', ['bb10', 'lab-padrao', 'lab-padrao'])).toBe('bb10');
    expect(proximoEstadio('bb10', ['lab-extra'])).toBe('lab-extra');
  });
  it('aceita o alias lab, o id direto e usa BB-10 para URL inválida ou ausente', () => {
    expect(estadioDaUrl('lab', ids)).toBe('lab-padrao');
    expect(estadioDaUrl('lab-extra', ids)).toBe('lab-extra');
    for (const valor of [null, '', 'bb10', 'ausente']) expect(estadioDaUrl(valor, ids)).toBe('bb10');
    expect(estadioDaUrl('lab', [])).toBe('bb10');
  });
});
