// claude---(lancar-plana)
// Lançamento inclinado com alturaQueda 0: a borda da ponta plana não nasce dentro do chão
// (o Baumgarte a jogava para cima). Com queda 0,01 a posição inicial é a de sempre, bit a bit.
import { describe, it, expect } from 'vitest';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { criarMundo, enfileirar, passo } from '../../src/sim/mundo.ts';
import { lancar } from '../../src/sim/lancar.ts';
import { MODELOS } from '../../src/sim/tips/index.ts';
import { cos, sen } from '../../src/core/trig/index.ts';
import { specTeste } from './apoio.ts';

const grau = Math.PI / 180;
const A = 0.0025;
const spec = (forma: 'flat' | 'borracha' | 'afiada', raio = A) => specTeste({ ponta: { forma, raio, raioGiro: raio * 0.8 } });
const params = (inclinacao: number, alturaQueda: number) => ({ x: 0, z: 0, inclinacao, direcao: 0.7, velocidade: 0, omega: 500, alturaQueda });
const mundo = (s: ReturnType<typeof spec>) => criarMundo({ chao: criarChaoPlano(), beys: [s], semente: 1 });

describe('lançamento inclinado, ponta com disco', () => {
  for (const forma of ['flat', 'borracha'] as const) {
    for (const graus of [10, 15, 20]) {
      it(`${forma} a ${graus} graus, queda 0: nasce sem penetrar e sem subir no 1º tick`, () => {
        const m = mundo(spec(forma));
        lancar(m.chao, m.corpos[0]!, params(graus * grau, 0));
        const ct = MODELOS[forma].contato(m.corpos[0]!, m.chao);
        expect(ct === null || ct.profundidade <= 1e-12).toBe(true); // 1e-12 m: só o ruído de arredondamento da borda exata
        const m2 = mundo(spec(forma));
        enfileirar(m2, { tick: 0, tipo: 'lancar', corpo: 0, params: params(graus * grau, 0) });
        passo(m2);
        expect(m2.corpos[0]!.v.y).toBeLessThanOrEqual(0);
      });
    }
  }

  it('afiada (esfera) não muda: p.y = altura + l·cos θ', () => {
    const s = spec('afiada', 0.0005);
    const m = mundo(s);
    lancar(m.chao, m.corpos[0]!, params(15 * grau, 0));
    expect(m.corpos[0]!.p.y).toBe(0 + s.l * cos(15 * grau));
  });

  it('queda 0,01: posição inicial bit a bit a de antes (fundo = altura + queda)', () => {
    const s = spec('flat');
    const m = mundo(s);
    lancar(m.chao, m.corpos[0]!, params(15 * grau, 0.01));
    expect(A * sen(15 * grau)).toBeLessThan(0.01); // o déficit é zero nessa queda
    expect(m.corpos[0]!.p.y).toBe(0.01 + s.l * cos(15 * grau));
  });
});
