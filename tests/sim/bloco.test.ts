// claude---(manifold)
// Solução em bloco da normal de um grupo do manifold (bloco.ts): sai uma solução do LCP do grupo
// (x ≥ 0, w = vn − alvo ≥ 0, x·w = 0), também com 3 pontos colineares de normais paralelas, em que a
// matriz 3×3 é singular e a solução vem de um subconjunto de 2. Rodada 3: a 3×3 é rejeitada (contador),
// a solução tem suporte em 2 pontos e, sem solução, o bloco não aplica nada e o grupo fica com as passadas.
import { describe, it, expect } from 'vitest';
import { v, dot, sub } from '../../src/core/vec3.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { criarCorpo, velocidadeNoPonto } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, passo, DT } from '../../src/sim/mundo.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { resolverContatos } from '../../src/sim/impulsos.ts';
import type { ContatoImpulso, Preparado } from '../../src/sim/impulsos.ts';
import { resolverBloco, novoDiagnostico } from '../../src/sim/bloco.ts';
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

/** Os 3 pontos penetrando (as três bordas) do primeiro tick em que aparecem, com os corpos desse tick. */
function tresPontos(): ContatoImpulso[] {
  const m = criarMundo({
    chao: criarChaoPlano(-1), beys: [specTeste({ contorno: TRES }), specTeste({ contorno: TRES })], semente: 1,
    materiais: tabelaUniforme({ atrito: 0, restituicao: 0.5 }), contato: { manifold: false, warmStart: false },
  });
  const base = { ...lancamentoParado(10), alturaQueda: 1, velocidade: 1 };
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.025, direcao: 0 } });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.025, direcao: Math.PI } });
  passo(m);
  for (let t = 0; t < 20; t++) {
    const [a, b] = m.corpos as [Corpo, Corpo];
    const pontos = contatosEntreBeys(a, b, m.materiais, DT, CONTATO_PADRAO).filter((p) => p.contato.profundidade >= 0);
    if (pontos.length === 3) return pontos.map((p) => p.contato);
    passo(m);
  }
  throw new Error('os 3 pontos não apareceram');
}

/** Os mesmos contatos com cópias dos corpos (mesmo estado): duas soluções do mesmo começo. */
function copiar(ks: readonly ContatoImpulso[]): ContatoImpulso[] {
  const a = { ...ks[0]!.a }, b = { ...ks[0]!.b! };
  return ks.map((k) => ({ ...k, a, b }));
}

describe('solução em bloco do manifold', () => {
  it('as três bordas (quase colineares: o meio está 0,2 mm para dentro): o conjunto de 3 sai e a solução tem suporte em 2', () => {
    const diag = novoDiagnostico();
    let testou = false;
    resolverContatos(tresPontos(), DT, {
      antes: (ps) => {
        expect(resolverBloco(ps, diag)).toBe(true);
        expect(ps.filter((p) => p.jn > 0)).toHaveLength(2); // o conjunto de 3 deu impulso negativo e foi rejeitado
        for (const p of ps) {
          const w = vn(p) - p.alvo;
          expect(p.jn).toBeGreaterThanOrEqual(0);
          expect(w).toBeGreaterThan(-1e-9);
          expect(Math.abs(p.jn * w)).toBeLessThan(1e-12);
        }
        testou = true;
      },
    });
    expect(testou).toBe(true);
    expect(diag).toMatchObject({ grupos: 1, semSolucao: 0 });
  });

  it('3 pontos exatamente colineares, normais paralelas: a 3×3 singular é rejeitada (contador) e um subconjunto resolve', () => {
    const a = criarCorpo(specTeste()), b = criarCorpo(specTeste());
    b.p = v(0.045, 0, 0); a.v = v(1, 0, 0); b.v = v(-1, 0, 0); a.L = v(0, 0, 2e-4); // girando em z: precisa de torque
    const ks: ContatoImpulso[] = [-0.004, 0, 0.004].map((y) => ({
      a, b, ponto: v(0.0225, y, 0), normal: v(-1, 0, 0), profundidade: 0, atrito: 0, restituicao: 0.5, raioGiro: 0, correcaoNaPosicao: true,
    }));
    const diag = novoDiagnostico();
    resolverContatos(ks, DT, {
      antes: (ps) => {
        expect(resolverBloco(ps, diag)).toBe(true);
        for (const p of ps) {
          const w = vn(p) - p.alvo;
          expect(w).toBeGreaterThan(-1e-9);
          expect(Math.abs(p.jn * w)).toBeLessThan(1e-12);
        }
        expect(ps.filter((p) => p.jn > 0).length).toBeLessThanOrEqual(2);
      },
    });
    expect(diag.singulares).toBeGreaterThanOrEqual(1);
    expect(diag.semSolucao).toBe(0);
  });

  it('sem solução: o bloco não aplica nada, conta, e o grupo fica com as passadas (= o laço sem bloco)', () => {
    const ks = tresPontos(), ref = copiar(ks);
    const diag = novoDiagnostico();
    const comFalha = resolverContatos(ks, DT, {
      antes: (ps) => {
        const v0 = { ...ps[0]!.k.a.v }, alvo = ps[0]!.alvo;
        ps[0]!.alvo = Number.NaN; // nenhum subconjunto passa na checagem
        expect(resolverBloco(ps, diag)).toBe(false);
        ps[0]!.alvo = alvo;
        expect(ps[0]!.k.a.v).toEqual(v0);
        expect(ps.every((p) => p.jn === 0)).toBe(true);
      },
    });
    expect(diag).toMatchObject({ grupos: 1, semSolucao: 1 });
    expect(comFalha).toEqual(resolverContatos(ref, DT));
  });
});
