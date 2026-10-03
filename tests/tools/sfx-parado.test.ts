// claude---(sfx-gemini)
import { describe, it, expect } from 'vitest';
import { ESTADO_PARADO_INICIAL, atualizarParado } from '../../src/tools/visao/sfx/parado.ts';

describe('sfx-parado', () => {
  it('tick andando não parado', () => {
    let res = atualizarParado(ESTADO_PARADO_INICIAL, 1, 100);
    expect(res.parado).toBe(false);
    res = atualizarParado(res.estado, 2, 101);
    expect(res.parado).toBe(false);
  });

  it('tick igual por menos de 0.1s não parado', () => {
    let res = atualizarParado(ESTADO_PARADO_INICIAL, 1, 100);
    res = atualizarParado(res.estado, 1, 100.05);
    expect(res.parado).toBe(false);
  });

  it('tick igual por mais de 0.1s parado, e voltar a andar despara', () => {
    let res = atualizarParado(ESTADO_PARADO_INICIAL, 1, 100);
    res = atualizarParado(res.estado, 1, 100.15);
    expect(res.parado).toBe(true);

    res = atualizarParado(res.estado, 2, 100.2);
    expect(res.parado).toBe(false);
  });
});
