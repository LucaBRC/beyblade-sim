// claude---(atributos-v4) a segurança do piso (seguranca.ts; spec balanceamento-v4.md §3.1b): penetração, "atravessou" e ring-out
import { describe, it, expect } from 'vitest';
import { cruzou, penetracoes, seguranca, type Rodada } from '../../src/tools/diag/choque-v4/seguranca.ts';

const v = (x: number, z = 0) => ({ x, y: 0, z });

describe('choque-v4: a segurança do piso', () => {
  it('penetração: só bey × bey (com b), que corrige posição e com profundidade > 0, em mm', () => {
    const k = (b: unknown, c: boolean | undefined, p: number) => ({ b, correcaoNaPosicao: c, profundidade: p });
    expect(penetracoes([k({}, true, 0.0012), k(null, true, 0.005), k({}, undefined, 0.003), k({}, true, -0.001)])).toEqual([1.2]);
  });
  it('atravessou: a distância horizontal dos centros abaixo do maior raio de roda (a altura não conta)', () => {
    expect(cruzou(v(0), v(0.02), 0.025, 0.02)).toBe(true);
    expect(cruzou(v(0), v(0.03), 0.025, 0.02)).toBe(false);
    expect(cruzou(v(0), { x: 0.01, y: 5, z: 0.01 }, 0.02, 0.02)).toBe(true);
  });
  it('o resumo: máx, p99, o maior p99 por semente e o ring-out', () => {
    const r = (semente: number, profs: number[], ringOut = false): Rodada => ({ par: 0, semente, profs, ringOut });
    const k = seguranca([r(1, [0.1, 0.2]), r(2, [0.5, 3], true), r(2, [])], 4);
    expect(k.profMax).toBe(3);
    expect(k.p99MaxSemente).toBe(0.5); // semente 2: [0,5; 3] → o índice floor(0,99·1) = 0
    expect(k.atravessou).toBe(4);
    expect(k.ringOut).toBeCloseTo(1 / 3, 12);
    expect(seguranca([], 0)).toMatchObject({ profMax: 0, profP99: 0, ringOut: 0 });
  });
});
