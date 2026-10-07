// claude---(atributos-v4) a segurança do piso (seguranca.ts; spec balanceamento-v4.md §3.1b; Crivo, 07-10): a aproximação que sobra depois do solver e
// a projeção do corrigirPosicoes por impacto decidem; a penetração, o "atravessou" e o ring-out são informação
import { describe, it, expect } from 'vitest';
import { cruzou, penetracoes, projecaoDoTick, seguranca, type Rodada } from '../../src/tools/diag/choque-v4/seguranca.ts';
import { BETA, FOLGA } from '../../src/sim/preparar.ts';

const v = (x: number, z = 0) => ({ x, y: 0, z });
const k = (b: unknown, c: boolean | undefined, p: number, macio?: unknown) => ({ b, correcaoNaPosicao: c, profundidade: p, macio });

describe('choque-v4: a segurança do piso', () => {
  it('penetração: só bey × bey (com b), que corrige posição e com profundidade > 0, em mm', () => {
    expect(penetracoes([k({}, true, 0.0012), k(null, true, 0.005), k({}, undefined, 0.003), k({}, true, -0.001)])).toEqual([1.2]);
  });
  it('projeção: a conta do corrigirPosicoes, BETA·(prof − FOLGA), só nos bey × bey rígidos acima da folga, em mm', () => {
    const p = 0.001;
    expect(projecaoDoTick([k({}, true, p), k({}, true, p, {}), k(null, true, p), k({}, true, FOLGA / 2), k({}, false, p)]))
      .toBeCloseTo(BETA * (p - FOLGA) * 1000, 12);
    expect(projecaoDoTick([])).toBe(0);
  });
  it('atravessou: a distância horizontal dos centros abaixo do maior raio de roda (a altura não conta)', () => {
    expect(cruzou(v(0), v(0.02), 0.025, 0.02)).toBe(true);
    expect(cruzou(v(0), v(0.03), 0.025, 0.02)).toBe(false);
    expect(cruzou(v(0), { x: 0.01, y: 5, z: 0.01 }, 0.02, 0.02)).toBe(true);
  });
  it('o resumo: a fração e o p99 do v_ap depois, a projeção por impacto (p99, o maior p99 por semente) e a informação', () => {
    const r = (semente: number, vDepois: number[], ringOut = false): Rodada => ({ par: 0, semente, profs: [0.1, 3], vDepois, ringOut });
    const im = [{ semente: 1, projecao: 0.2 }, { semente: 1, projecao: 0.4 }, { semente: 2, projecao: 1, atravessou: true }];
    const s = seguranca([r(1, [-0.1, 0.02]), r(2, [0.3, -0.2], true)], im);
    expect(s.fracVDepois).toBe(0.5);
    expect(s.vDepoisP99).toBe(0.02); // [−0,2; −0,1; 0,02; 0,3] → o índice floor(0,99·3) = 2
    expect(s.vDepoisP99Semente).toBe(-0.1); // semente 1: [−0,1; 0,02] → índice 0 = −0,1; semente 2: −0,2; o maior p99 negativo fica negativo
    expect(s.projP99Semente).toBe(1);
    expect(s.atravessou).toBe(1);
    expect(s.profMax).toBe(3);
    expect(s.ringOut).toBe(0.5);
    expect(seguranca([], [])).toMatchObject({ fracVDepois: 0, vDepoisP99: 0, projP99: 0, ringOut: 0 });
  });
});
