// claude---(manifold)
// Solução em bloco da normal de um grupo do manifold (bloco.ts): sai uma solução do LCP do grupo
// (x ≥ 0, w = vn − alvo ≥ 0, x·w = 0), também com 3 pontos colineares de normais paralelas, em que a
// matriz 3×3 é singular e a solução vem de um subconjunto de 2.
import { describe, it, expect } from 'vitest';
import { dot, sub } from '../../src/core/vec3.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { velocidadeNoPonto } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo, DT } from '../../src/sim/mundo.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { resolverContatos } from '../../src/sim/impulsos.ts';
import type { Preparado } from '../../src/sim/impulsos.ts';
import { resolverBloco } from '../../src/sim/bloco.ts';
import { contatosEntreBeys } from '../../src/sim/manifold-beys.ts';
import { CONTATO_PADRAO } from '../../src/sim/manifold.ts';
import { contornoDeCilindros } from '../../src/content/contorno-bey.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

/** três bordas de 22 mm (15–16, 19–20, 23–24 mm) e cintura de 20 mm, em faixas de 1 mm */
const TRES = contornoDeCilindros(Array.from({ length: 9 }, (_, k) => {
  const y0 = 0.015 + k * 0.001;
  return { raio: k % 4 === 0 ? 0.022 : 0.02, y0, y1: y0 + 0.001, material: 'metal' as const };
}));

const vn = (p: Preparado): number => dot(sub(velocidadeNoPonto(p.k.a, p.rA), velocidadeNoPonto(p.k.b!, p.rB)), p.k.normal);

describe('solução em bloco do manifold', () => {
  it('3 pontos colineares, normais paralelas: resolve por um subconjunto e cumpre o LCP', () => {
    const m = criarMundo({
      chao: criarChaoPlano(-1), beys: [specTeste({ contorno: TRES }), specTeste({ contorno: TRES })], semente: 1,
      materiais: tabelaUniforme({ atrito: 0, restituicao: 0.5 }), contato: { manifold: false, warmStart: false },
    });
    const base = { ...lancamentoParado(10), alturaQueda: 1, velocidade: 1 };
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.025, direcao: 0 } });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.025, direcao: Math.PI } });
    passo(m);
    let testou = false;
    for (let t = 0; t < 20 && !testou; t++) {
      const [a, b] = m.corpos as [Corpo, Corpo];
      const pontos = contatosEntreBeys(a, b, m.materiais, DT, CONTATO_PADRAO).filter((p) => p.contato.profundidade >= 0);
      if (pontos.length === 3) {
        resolverContatos(pontos.map((p) => p.contato), DT, {
          antes: (ps) => {
            expect(resolverBloco(ps)).toBe(true);
            for (const p of ps) {
              const w = vn(p) - p.alvo;
              expect(p.jn).toBeGreaterThanOrEqual(0);
              expect(w).toBeGreaterThan(-1e-9);
              expect(Math.abs(p.jn * w)).toBeLessThan(1e-12);
            }
            expect(ps.some((p) => p.jn > 0)).toBe(true);
          },
        });
        testou = true;
      }
      passo(m);
    }
    expect(testou).toBe(true);
  });
});
