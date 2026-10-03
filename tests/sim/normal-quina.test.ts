// claude---(coice-falso)
// Contato vértice × face no bey × bey (decisão do coordenador, rodada 2): quando o ponto está numa quina de A
// (o perfil de A acaba ali) e P tem face (as duas faixas coladas), a normal é a da FACE de P, invertida. Quina ×
// quina: horizontal (a face vertical da faixa de A). Face de A: a normal de A de sempre. Cones com faixas de 0,75 mm
// (o meio ± 1,5 mm cai no meio de outra) e de 1 mm gerados como em contornoDoBey (base + i·1 mm, base sorteada: o meio
// ± 1,5 mm cai numa fronteira e o float escolhia a faixa; por isso as vizinhas de P são por índice).
import { describe, it, expect } from 'vitest';
import { v, sub } from '../../src/core/vec3.ts';
import { fromAxisAngle, mul, rotate } from '../../src/core/quat.ts';
import { criarPrng, proximo } from '../../src/core/prng.ts';
import type { Vec3 } from '../../src/core/vec3.ts';
import type { FaixaContorno } from '../../src/sim/bey-spec.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { contatoEntreBeys } from '../../src/sim/contato-beys.ts';
import { contatosEntreBeys } from '../../src/sim/manifold-beys.ts';
import { CONTATO_PADRAO } from '../../src/sim/manifold.ts';
import { criarMundo, DT } from '../../src/sim/mundo.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { specTeste } from './apoio.ts';

const N = 64;
function faixas(y0: number, altura: number, n: number, raio: (yMeio: number) => number): FaixaContorno[] {
  return Array.from({ length: n }, (_, k) => {
    const a = y0 + k * altura, r = raio(a + altura / 2);
    return { y0: a, y1: a + altura, raios: new Array<number>(N).fill(r), materiais: new Array(N).fill('metal') };
  });
}
/** cone de dr/dy = −2/3, faixas de 0,75 mm de 12 a 24 mm */
const cone = faixas(0.012, 0.00075, 16, (y) => 0.026 - (2 / 3) * (y - 0.012));
const raioCone = (y: number) => 0.026 - (2 / 3) * (y - 0.012);
/** cilindro de 22 mm numa faixa só, de 22 a 30 mm: quina embaixo */
const alto = faixas(0.022, 0.008, 1, () => 0.022);

/** a em x = 0 e b em x = d, parados, eixos verticais, na mesma altura */
function par(ca: FaixaContorno[], cb: FaixaContorno[], d: number): [Corpo, Corpo, ReturnType<typeof criarMundo>] {
  const m = criarMundo({
    chao: criarChaoPlano(-1), semente: 1, materiais: tabelaUniforme({ atrito: 0, restituicao: 0 }),
    beys: [specTeste({ contorno: ca }), specTeste({ contorno: cb })],
  });
  m.corpos.forEach((c, i) => { c.p = v(i === 0 ? 0 : d, 0.1, 0); c.v = v(0, 0, 0); c.L = v(0, 0, 0); c.ativo = true; });
  return [m.corpos[0] as Corpo, m.corpos[1] as Corpo, m];
}
function confere(n: Vec3, esperado: Vec3): void {
  expect(n.x).toBeCloseTo(esperado.x, 9);
  expect(n.y).toBeCloseTo(esperado.y, 9);
  expect(n.z).toBeCloseTo(esperado.z, 9);
}
const c = 1 / Math.sqrt(1 + 4 / 9), s = (2 / 3) / Math.sqrt(1 + 4 / 9);

describe('normal vértice × face no bey × bey', () => {
  // a faixa do cone mais funda dentro do alto é a de meio 22,125 mm (raio 19,25 mm); 0,5 mm de penetração
  const d = raioCone(0.022125) + 0.022 - 0.0005;

  it('quina de baixo de A (alto) contra a face do cone P: a normal é a da face de P invertida (a 1e-9)', () => {
    const [a, b, m] = par(cone, alto, d); // P = a (cone), A = b (alto); normal de b para a = −(normal de P)
    const esperado = v(-c, -s, 0);
    confere(contatoEntreBeys(a, b, m.materiais, DT)!.contato.normal, esperado);
    confere(contatosEntreBeys(a, b, m.materiais, DT, CONTATO_PADRAO)[0]!.contato.normal, esperado);
  });

  it('os mesmos corpos trocados de lado (P = b): a mesma normal, com o sinal do par', () => {
    const [a, b, m] = par(alto, cone, -d); // a = alto em 0, b = cone em −d: normal de b para a = +(normal de P)
    const esperado = v(c, s, 0);
    confere(contatoEntreBeys(a, b, m.materiais, DT)!.contato.normal, esperado);
    confere(contatosEntreBeys(a, b, m.materiais, DT, CONTATO_PADRAO)[0]!.contato.normal, esperado);
  });

  it('quina × quina (dois cilindros com a base na mesma altura): normal horizontal', () => {
    const [a, b, m] = par(alto, alto, 0.044 - 0.0005);
    confere(contatoEntreBeys(a, b, m.materiais, DT)!.contato.normal, v(-1, 0, 0));
    confere(contatosEntreBeys(a, b, m.materiais, DT, CONTATO_PADRAO)[0]!.contato.normal, v(-1, 0, 0));
  });
});

describe('vértice × face: P com faixas de 1 mm de base arbitrária (vizinhas por índice)', () => {
  const g = criarPrng(31);
  const u = (lo: number, hi: number) => lo + (hi - lo) * proximo(g);
  /** faixas como em contornoDoBey: y0 = base + i·1 mm, y1 = base + (i + 1)·1 mm; raio no meio */
  const doBey = (base: number, n: number, raio: (y: number) => number): FaixaContorno[] => Array.from({ length: n }, (_, i) => {
    const y0 = base + i * 0.001, y1 = base + (i + 1) * 0.001;
    return { y0, y1, raios: new Array<number>(N).fill(raio((y0 + y1) / 2)), materiais: new Array(N).fill('metal') };
  });
  for (const lado of ['penúltima faixa de P, quina de baixo de A', '2ª faixa de P, quina de cima de A'] as const) {
    it(`${lado}: a normal é a da face de P, com a inclinação do cone (a 1e-9), em 40 bases sorteadas`, () => {
      for (let t = 0; t < 40; t++) {
        const base = u(0.008, 0.016), n = 5 + Math.floor(u(0, 5)), k = u(0.2, 1) * (lado.startsWith('pen') ? -1 : 1);
        const raio = (y: number) => 0.021 + k * (y - base - 0.0025);
        const P = doBey(base, n, raio);
        const alvo = lado.startsWith('pen') ? n - 2 : 1, f = P[alvo]!, yMeio = (f.y0 + f.y1) / 2;
        // A: cilindro de 22 mm numa faixa de 8 mm, com a borda de baixo (ou de cima) na borda da faixa de P
        const A = lado.startsWith('pen') ? faixas(f.y0, 0.008, 1, () => 0.022) : faixas(f.y1 - 0.008, 0.008, 1, () => 0.022);
        const [a, b, m] = par(P, A, raio(yMeio) + 0.022 - 0.0003);
        const esperado = v(-1 / Math.hypot(1, k), k / Math.hypot(1, k), 0); // −(ρ̂ − k·ŷ)/|…|, de b (A) para a (P)
        confere(contatoEntreBeys(a, b, m.materiais, DT)!.contato.normal, esperado);
        confere(contatosEntreBeys(a, b, m.materiais, DT, CONTATO_PADRAO)[0]!.contato.normal, esperado);
      }
    });
  }
});

describe('vértice × face com corpos girados (composição dos quadros)', () => {
  it('a cena do alto × cone girada 20° em torno de (1, 0, 1)/√2: a normal gira junto (a 1e-9)', () => {
    const d = raioCone(0.022125) + 0.022 - 0.0005;
    const [a0, b0, m0] = par(cone, alto, d);
    const n0 = contatoEntreBeys(a0, b0, m0.materiais, DT)!.contato.normal;
    const R = fromAxisAngle(v(Math.SQRT1_2, 0, Math.SQRT1_2), (20 * Math.PI) / 180);
    const [a, b, m] = par(cone, alto, d);
    for (const c of [a, b]) { c.p = rotate(R, sub(c.p, v(0, 0.1, 0))); c.q = mul(R, c.q); }
    const esperado = rotate(R, n0);
    confere(contatoEntreBeys(a, b, m.materiais, DT)!.contato.normal, esperado);
    confere(contatosEntreBeys(a, b, m.materiais, DT, CONTATO_PADRAO)[0]!.contato.normal, esperado);
  });

  it('só P girado 30° no próprio eixo (cone axissimétrico: a geometria não muda, os quadros sim): a mesma normal', () => {
    // A.q = 1 e P.q ≠ 1: a normal de P vai do quadro de P ao de A por conj(A.q)·P.q; trocar o conj a giraria de −60°
    const d = raioCone(0.022125) + 0.022 - 0.0005;
    const [a, b, m] = par(cone, alto, d);
    a.q = fromAxisAngle(v(0, 1, 0), Math.PI / 6);
    confere(contatoEntreBeys(a, b, m.materiais, DT)!.contato.normal, v(-c, -s, 0));
    confere(contatosEntreBeys(a, b, m.materiais, DT, CONTATO_PADRAO)[0]!.contato.normal, v(-c, -s, 0));
  });
});
