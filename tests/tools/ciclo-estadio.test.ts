// claude---(arenas-codex)
import { describe, expect, it } from 'vitest';
import { proximoEstadio, estadioDaUrl } from '../../src/tools/visao/ciclo-estadio.ts';

describe('ciclo dos estádios da batalha', () => {
  const ids = ['lab-ataque', 'lab-blocos', 'lab-padrao', 'lab-stamina'];
  it('começa no BB-10, prioriza o padrão e preserva a ordem dos demais ids', () => {
    let atual = 'bb10';
    const ciclo = Array.from({ length: 5 }, () => (atual = proximoEstadio(atual, ids)));
    expect(ciclo).toEqual(['lab-padrao', 'lab-ataque', 'lab-blocos', 'lab-stamina', 'bb10']);
    expect(ids).toEqual(['lab-ataque', 'lab-blocos', 'lab-padrao', 'lab-stamina']);
  });
  it('suporta lista vazia, id desconhecido e ids repetidos', () => {
    expect(proximoEstadio('bb10', [])).toBe('bb10');
    expect(proximoEstadio('ausente', ids)).toBe('bb10');
    expect(proximoEstadio('lab-ataque', ['bb10', 'lab-ataque', 'lab-ataque'])).toBe('bb10');
    expect(proximoEstadio('bb10', ['lab-stamina'])).toBe('lab-stamina');
  });
  it('aceita o alias lab, o id direto e usa BB-10 para URL inválida ou ausente', () => {
    expect(estadioDaUrl('lab', ids)).toBe('lab-padrao');
    expect(estadioDaUrl('lab-stamina', ids)).toBe('lab-stamina');
    for (const valor of [null, '', 'bb10', 'ausente']) expect(estadioDaUrl(valor, ids)).toBe('bb10');
    expect(estadioDaUrl('lab', [])).toBe('bb10');
  });
});
