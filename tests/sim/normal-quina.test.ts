// claude---(coice-falso)
// Contato vértice × face no bey × bey (decisão do coordenador, rodada 2): quando o ponto está numa quina de A
// (a faixa de A não tem vizinha num sentido do eixo) e P tem perfil nesse sentido, a normal é a da FACE de P,
// invertida (quina de A contra a face de P). Quina × quina: a inclinação de A de um lado só (ou horizontal).
// Face de A: a normal de A de sempre. Cones com faixas de 0,75 mm: o meio de uma faixa ± 1,5 mm cai no meio
// de outra, e a diferença central de um cone linear é exata.
import { describe, it, expect } from 'vitest';
import { v } from '../../src/core/vec3.ts';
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
