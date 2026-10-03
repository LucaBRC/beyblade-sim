// claude---(passo-configuravel)
import { describe, it, expect } from 'vitest';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { criarMundo, enfileirar, passo, hashMundo, DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

describe('passo configurável', () => {
  it('padrão: dt = 1/2000 e o hash não muda', () => {
    const a = criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1 });
    const b = criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1, dt: DT });
    expect(a.dt).toBe(1 / 2000);
    expect(hashMundo(a)).toBe(hashMundo(b));
  });
  it('queda livre a 8 kHz: v cai g·dt por tick', () => {
    const m = criarMundo({ chao: criarChaoPlano(-1), beys: [specTeste()], semente: 1, dt: 1 / 8000 });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...lancamentoParado(100), alturaQueda: 0.5 } });
    passo(m);
    const v0 = m.corpos[0]!.v.y;
    passo(m);
    expect(m.corpos[0]!.v.y - v0).toBeCloseTo(-GRAVIDADE / 8000, 12);
  });
  it('dt fora de (0, 1/500] é recusado', () => {
    for (const dt of [0, -1, 1 / 100, Number.NaN]) {
      expect(() => criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1, dt })).toThrow('dt');
    }
  });
  it('o hash separa 2 kHz de 8 kHz', () => {
    const a = criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1 });
    const b = criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1, dt: 1 / 8000 });
    expect(hashMundo(a)).not.toBe(hashMundo(b));
  });
});
