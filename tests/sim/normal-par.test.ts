// claude---(coice-falso)
// A normal bey × bey é do PAR (revisão do Codex na rodada 2): os dois lados concordam sobre quem é quina e quem é
// face, então trocar a ordem dos corpos só troca o sinal da normal; e a normal trocada (a da face de P) nunca vira
// a profundidade do avesso: com folga radial, o ponto não chega ao solver como penetração.
import { describe, it, expect } from 'vitest';
import { v, add, sub, len, dot, norm } from '../../src/core/vec3.ts';
import type { Vec3 } from '../../src/core/vec3.ts';
import { fromAxisAngle } from '../../src/core/quat.ts';
import { criarPrng, proximo } from '../../src/core/prng.ts';
import type { Prng } from '../../src/core/prng.ts';
import type { FaixaContorno } from '../../src/sim/bey-spec.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { raioNoAngulo } from '../../src/sim/contorno.ts';
import { contatoEntreBeys } from '../../src/sim/contato-beys.ts';
import { amostrasEntreBeys, contatosEntreBeys } from '../../src/sim/manifold-beys.ts';
import { CONTATO_PADRAO } from '../../src/sim/manifold.ts';
import { resolverContatos } from '../../src/sim/impulsos.ts';
import { DT } from '../../src/sim/mundo.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { specTeste } from './apoio.ts';

const N = 64;
const mats = tabelaUniforme({ atrito: 0, restituicao: 1 });
/** faixas de 1 mm de y0 (m), n faixas; raio(meio da faixa, amostra) */
function faixas(y0: number, n: number, raio: (yMeio: number, i: number) => number): FaixaContorno[] {
  return Array.from({ length: n }, (_, k) => {
    const a = y0 + k * 0.001;
    const raios = Array.from({ length: N }, (_, i) => raio(a + 0.0005, i));
    return { y0: a, y1: a + 0.001, raios, materiais: new Array(N).fill('metal') };
  });
}
function corpo(contorno: FaixaContorno[], p: Vec3, eixoGiro: Vec3 = v(1, 0, 0), angulo = 0): Corpo {
  const c = criarCorpo(specTeste({ contorno }));
  c.p = p; c.q = fromAxisAngle(eixoGiro, angulo); c.ativo = true;
  return c;
}
function antissimetrica(a: Corpo, b: Corpo): number {
  const um = contatoEntreBeys(a, b, mats, DT), dois = contatoEntreBeys(b, a, mats, DT);
  expect(um === null).toBe(dois === null);
  if (!um || !dois) return 0;
  // num empate exato da varrida (perfis simétricos) cada ordem fica com a amostra de um lado (0,5 mm uma da outra):
  // o ponto pode mudar, a normal não
  expect(len(add(um.contato.normal, dois.contato.normal))).toBeLessThan(1e-12);
  const ps = contatosEntreBeys(a, b, mats, DT, CONTATO_PADRAO), qs = contatosEntreBeys(b, a, mats, DT, CONTATO_PADRAO);
  expect(len(add(ps[0]!.contato.normal, qs[0]!.contato.normal))).toBeLessThan(1e-12);
  // os pontos que as duas ordens escolhem iguais (a mesma amostra) têm normais opostas e a mesma profundidade
  for (const p of ps) {
    const q = qs.find((x) => len(sub(x.contato.ponto, p.contato.ponto)) < 1e-12);
    if (!q) continue;
    expect(len(add(p.contato.normal, q.contato.normal))).toBeLessThan(1e-12);
    expect(q.contato.profundidade).toBe(p.contato.profundidade);
  }
  return ps.length;
}
/** sinal da profundidade enviada = sinal da sobreposição radial da amostra, em todo ponto do manifold */
function profundidadeCoerente(a: Corpo, b: Corpo): number {
  const ams = amostrasEntreBeys(a, b, DT, CONTATO_PADRAO), ps = contatosEntreBeys(a, b, mats, DT, CONTATO_PADRAO);
  ams.forEach((k, i) => {
    const radial = raioNoAngulo(k.fa, k.phi) - k.rho, prof = ps[i]!.contato.profundidade;
    if (radial !== 0) expect(Math.sign(prof)).toBe(Math.sign(radial));
  });
  return ams.length;
}

describe('normal do par: antissimétrica na troca de A e B', () => {
  // o caso do Codex: A de 15 a 23 mm, P de 22 a 30 mm, r = 22 − 0,5·(y − 22,5) mm nos dois; quina × quina na faixa
  // de 22–23 mm (A acaba em cima, P embaixo). Antes cada lado lia o outro como face: n_y com o mesmo sinal nas duas ordens.
  const r = (y: number) => 0.022 - 0.5 * (y - 0.0225);
  it('A 15–23 mm × P 22–30 mm, 0,5 mm de sobreposição: n(A,P) = −n(P,A) a 1e-12', () => {
    const A = corpo(faixas(0.015, 8, r), v(0, 0.1, 0)), P = corpo(faixas(0.022, 8, r), v(0.0435, 0.1, 0));
    expect(antissimetrica(A, P)).toBeGreaterThan(0);
  });

  it('varredura sorteada (perfis, alturas, distâncias, inclinação até 10°): n(A,P) = −n(P,A) a 1e-12', () => {
    const g: Prng = criarPrng(20261002);
    const u = (lo: number, hi: number) => lo + (hi - lo) * proximo(g);
    let cenas = 0;
    for (let t = 0; t < 80; t++) {
      const perfil = (): { c: FaixaContorno[]; R: number } => {
        const y0 = u(0.012, 0.02), n = 2 + Math.floor(u(0, 8)), R = u(0.018, 0.024), k = u(-1, 1), amp = u(0, 0.001), m = [0, 4, 8][Math.floor(u(0, 3))]!;
        return { c: faixas(y0, n, (y, i) => R + k * (y - y0) + amp * Math.cos((m * 2 * Math.PI * i) / N)), R };
      };
      const pa = perfil(), pb = perfil();
      const eixoA = norm(v(u(-1, 1), 0, u(-1, 1))), eixoB = norm(v(u(-1, 1), 0, u(-1, 1)));
      const A = corpo(pa.c, v(0, 0.1, 0), eixoA, u(0, 0.1745));
      const B = corpo(pb.c, v(pa.R + pb.R - u(0.0001, 0.001), 0.1 + u(-0.004, 0.004), u(-0.003, 0.003)), eixoB, u(0, 0.1745));
      if (antissimetrica(A, B) > 0) cenas++;
    }
    expect(cenas).toBeGreaterThan(20);
  });
});

describe('normal do par: a profundidade nunca vira do avesso', () => {
  // o caso do Codex: A cilindro de 22 mm numa faixa (20–21 mm); P com 8 faixas (17–25 mm) de lobos grandes,
  // r_i = 22 + 6·cos(iπ/4) mm, em (41, −1, 0) mm, girado 0,1 rad em x. Um ponto com folga radial de 0,957 mm ganhava a
  // normal da face de P quase tangente (0,160; 0,099; −0,982) e ia ao solver com profundidade +0,063 mm.
  const cena = () => {
    const A = corpo(faixas(0.02, 1, () => 0.022), v(0, 0.1, 0));
    const P = corpo(faixas(0.017, 8, (_, i) => 0.022 + 0.006 * Math.cos((i * Math.PI) / 4)), v(0.041, 0.099, 0), v(1, 0, 0), 0.1);
    return { A, P };
  };
  it('o sinal da profundidade é o da sobreposição radial em todo ponto', () => {
    const { A, P } = cena();
    expect(profundidadeCoerente(A, P)).toBeGreaterThan(0);
    expect(profundidadeCoerente(P, A)).toBeGreaterThan(0);
  });
  it('P se afastando a 0,1 m/s em z, e = 1: o ponto com folga não leva impulso', () => {
    const { A, P } = cena();
    P.v = v(0, 0, 0.1);
    const ams = amostrasEntreBeys(A, P, DT, CONTATO_PADRAO), ps = contatosEntreBeys(A, P, mats, DT, CONTATO_PADRAO);
    const jn = resolverContatos(ps.map((p) => p.contato), DT);
    ams.forEach((k, i) => { if (raioNoAngulo(k.fa, k.phi) - k.rho < 0) expect(jn[i]).toBe(0); });
  });
  it('varredura sorteada: o sinal da profundidade é o da sobreposição radial', () => {
    const g: Prng = criarPrng(7);
    const u = (lo: number, hi: number) => lo + (hi - lo) * proximo(g);
    let pontos = 0;
    for (let t = 0; t < 80; t++) {
      const amp = u(0, 0.006), m = [4, 8][Math.floor(u(0, 2))]!;
      const A = corpo(faixas(u(0.014, 0.02), 1 + Math.floor(u(0, 6)), () => u(0.02, 0.024)), v(0, 0.1, 0), norm(v(u(-1, 1), 0, u(-1, 1))), u(0, 0.1745));
      const P = corpo(faixas(u(0.014, 0.02), 2 + Math.floor(u(0, 8)), (_, i) => 0.022 + amp * Math.cos((m * 2 * Math.PI * i) / N)),
        v(0.044 + u(-0.004, 0.001), 0.1 + u(-0.003, 0.003), u(-0.003, 0.003)), norm(v(u(-1, 1), 0, u(-1, 1))), u(0, 0.1745));
      pontos += profundidadeCoerente(A, P) + profundidadeCoerente(P, A);
    }
    expect(pontos).toBeGreaterThan(40);
  });
});
