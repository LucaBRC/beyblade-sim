// claude---(manifold)
// Solução em bloco da normal de um grupo do manifold (bloco.ts): sai uma solução do LCP do grupo
// (x ≥ 0, w = vn − alvo ≥ 0, x·w = 0), também com 3 pontos colineares de normais paralelas, em que a
// matriz 3×3 é singular e a solução vem de um subconjunto de 2. Rodada 3: a 3×3 é rejeitada (contador),
// a solução tem suporte em 2 pontos e, sem solução, o bloco não aplica nada e o grupo fica com as passadas.
import { describe, it, expect } from 'vitest';
import { v, dot, sub } from '../../src/core/vec3.ts';
import { fromAxisAngle } from '../../src/core/quat.ts'; // claude---(coice-falso)
import { criarCorpo, velocidadeNoPonto } from '../../src/sim/corpo.ts';
import { DT } from '../../src/sim/mundo.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { resolverContatos } from '../../src/sim/impulsos.ts';
import type { ContatoImpulso, Preparado } from '../../src/sim/impulsos.ts';
import { resolverBloco, novoDiagnostico } from '../../src/sim/bloco.ts';
import { contatosEntreBeys } from '../../src/sim/manifold-beys.ts';
import { CONTATO_PADRAO } from '../../src/sim/manifold.ts';
import { contornoDeCilindros } from '../../src/content/contorno-bey.ts';
import { specTeste } from './apoio.ts';

/** três bordas de 22 mm (15–16, 19–20, 23–24 mm) e cintura de 20 mm, em faixas de 1 mm */
const TRES = contornoDeCilindros(Array.from({ length: 9 }, (_, k) => {
  const y0 = 0.015 + k * 0.001;
  return { raio: k % 4 === 0 ? 0.022 : 0.02, y0, y1: y0 + 0.001, material: 'metal' as const };
}));

const vn = (p: Preparado): number => dot(sub(velocidadeNoPonto(p.k.a, p.rA), velocidadeNoPonto(p.k.b!, p.rB)), p.k.normal);

// claude---(coice-falso) cena trocada na rodada 2 do coice-falso. Antes, dois beys lançados a 6 mm um do outro: os 3
// pontos penetravam porque as bordas de cima e de baixo tinham normal a 60° (o raio 0 de fora do contorno), que não
// segura a aproximação horizontal; com a normal horizontal (a face vertical do aro, contorno.ts), o contato
// especulativo para os dois antes de encostar e os 3 pontos nunca penetram. Agora os corpos são postos à mão: 0,3 mm
// de sobreposição, b inclinado 0,5° em z (profundidades 0,33, 0,30 e 0,26 mm: quase colineares, normais quase
// paralelas), 1 m/s um contra o outro. A propriedade é a mesma: 3 pontos ativos, a 3×3 rejeitada, suporte em 2.
/** Os 3 pontos penetrando (as três bordas), com os corpos deles. */
function tresPontos(): ContatoImpulso[] {
  const a = criarCorpo(specTeste({ contorno: TRES })), b = criarCorpo(specTeste({ contorno: TRES }));
  a.ativo = b.ativo = true;
  a.p = v(0, 0.1, 0); b.p = v(0.044 - 0.0003, 0.1, 0);
  b.q = fromAxisAngle(v(0, 0, 1), (0.5 * Math.PI) / 180);
  a.v = v(1, 0, 0); b.v = v(-1, 0, 0);
  a.L = v(0, a.spec.I3 * 10, 0); b.L = v(0, b.spec.I3 * 10, 0);
  const pontos = contatosEntreBeys(a, b, tabelaUniforme({ atrito: 0, restituicao: 0.5 }), DT, CONTATO_PADRAO)
    .filter((p) => p.contato.profundidade >= 0);
  if (pontos.length !== 3) throw new Error(`os 3 pontos não apareceram (${pontos.length})`);
  return pontos.map((p) => p.contato);
}

/** Os mesmos contatos com cópias dos corpos (mesmo estado): duas soluções do mesmo começo. */
function copiar(ks: readonly ContatoImpulso[]): ContatoImpulso[] {
  const a = { ...ks[0]!.a }, b = { ...ks[0]!.b! };
  return ks.map((k) => ({ ...k, a, b }));
}

describe('solução em bloco do manifold', () => {
  it('as três bordas (quase colineares: b inclinado 0,5°, normais quase paralelas): o conjunto de 3 sai e a solução tem suporte em 2', () => {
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


// claude---(restituicao-rapier) Cruzado com o Rapier: ContactConstraintNormalPart::solve_mlcp_two_constraints (dimforge/rapier, Apache-2.0,
// src/dynamics/solver/contact_constraint/contact_constraint_element.rs, commit 28d0ba9, linhas 302–369);
// os esperados vêm de docs/referencias/tarefa8/ (ref.mjs e gerar.mjs; o LEIA-ME.md de lá diz como reproduzir), caminho de bloco com
// cfm = 1. Dois pontos no mesmo corpo contra o chão (b = null), normais (0,1,0), z = 0:
// K_ij = 1/m + x_i·x_j/I1 (montada aqui, independente de bloco.ts); com vn = 0 e jn = 0, c = −alvo.
// Os esperados vieram de um porte do algoritmo do Rapier em Node (4 candidatos: ambos, só 0, só 1, nenhum),
// conferido contra a enumeração dos conjuntos ativos.
describe('solução em bloco 2×2 × Rapier (solve_mlcp_two_constraints)', () => {
  const casos = [
    { nome: 'ambos ativos', xs: [0.01, -0.01], c: [-1, -1], esperado: [0.02, 0.02], ativos: [0, 1] },
    { nome: 'ambos ativos, assimétrico', xs: [0.01, -0.02], c: [-1, -2], esperado: [0.028888888888888888, 0.024444444444444446], ativos: [0, 1] },
    { nome: 'só o ponto 0 (o 1 já fica com w ≥ 0)', xs: [0.01, 0.02], c: [-1, -1], esperado: [0.023999999999999997, 0], ativos: [0] },
    { nome: 'só o ponto 1', xs: [0.02, 0.01], c: [-1, -1], esperado: [0, 0.023999999999999997], ativos: [1] },
    { nome: 'nenhum (os dois separando)', xs: [0.01, -0.01], c: [0.5, 0.1], esperado: [0, 0], ativos: [] },
  ];
  for (const { nome, xs, c, esperado, ativos } of casos) {
    it(nome, () => {
      const a = criarCorpo(specTeste());
      const ks: ContatoImpulso[] = xs.map((x) => ({
        a, b: null, ponto: v(x, 0, 0), normal: v(0, 1, 0), profundidade: 0, atrito: 0, restituicao: 0, raioGiro: 0,
      }));
      const m = a.spec.massa, I1 = a.spec.I1;
      const K = xs.map((xi) => xs.map((xj) => 1 / m + (xi * xj) / I1));
      const diag = novoDiagnostico();
      let visto = false;
      resolverContatos(ks, DT, {
        antes: (ps) => {
          ps.forEach((p, i) => { p.alvo = -(c[i] as number); }); // vn = 0, então c = vn − alvo
          expect(resolverBloco(ps, diag)).toBe(true);
          ps.forEach((p, i) => {
            expect(Math.abs(p.jn - (esperado[i] as number))).toBeLessThan(1e-12);
            expect(p.jn > 0).toBe(ativos.includes(i));
            // complementaridade: w = c + K·x ≥ 0 e x·w = 0
            const w = (c[i] as number) + (K[i] as number[]).reduce((s, kij, j) => s + kij * (ps[j] as Preparado).jn, 0);
            expect(w).toBeGreaterThan(-1e-12);
            expect(Math.abs(p.jn * w)).toBeLessThan(1e-12);
          });
          visto = true;
        },
      });
      expect(visto).toBe(true);
      expect(diag).toMatchObject({ grupos: 1, semSolucao: 0 });
    });
  }
});
