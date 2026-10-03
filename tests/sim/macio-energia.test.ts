// claude---(f2b-ligar)
// Energia no choque com vários pontos de um par com ponto macio: o salto da restituição (restituir.ts) roda depois
// das passadas, fora do alvo do bloco e dos tetos de Stewart do warm-start.ts. Sem atrito, nenhum choque pode criar
// energia cinética (e = 1 incluso): 2 e 3 pontos, o 1º macio (especulativo ou já penetrando), os outros rígidos,
// geometria simétrica e assimétrica (um ponto se aproxima e outro já separa), contra o chão e contra outro bey.
// Cenas de tests/sim/manifold-energia.test.ts.
import { describe, it, expect, afterAll } from 'vitest';
import { v, norm, add, sub, scale, dot } from '../../src/core/vec3.ts';
import type { Vec3 } from '../../src/core/vec3.ts';
import { criarCorpo, energiaCinetica, inercia, velocidadeNoPonto } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import type { ContatoImpulso } from '../../src/sim/impulsos.ts';
import { resolverManifold } from '../../src/sim/warm-start.ts';
import { CONTATO_PADRAO } from '../../src/sim/manifold.ts';
import { DT } from '../../src/sim/mundo.ts';
import { moduloEfetivo } from '../../src/sim/macio.ts';
import { specTeste } from './apoio.ts';

const macio = { moduloEfetivo: moduloEfetivo({ E: 6.5e6, nu: 0.495 }, { E: 2.95e9, nu: 0.385 }), raio: 0.0065, massa: 0.0125, velocidade: 1.25 };

function corpo(p: Vec3, vel: Vec3, w: Vec3): Corpo {
  const c = criarCorpo(specTeste());
  c.p = p;
  c.v = vel;
  c.L = inercia(c, w);
  c.ativo = true;
  return c;
}

/** o 1º ponto é o macio, com a profundidade dada; todos do par levam parMacio */
const contato = (a: Corpo, b: Corpo | null, ponto: Vec3, normal: Vec3, e: number, i: number, profMacio: number): ContatoImpulso => ({
  a, b, ponto, normal: norm(normal), profundidade: i === 0 ? profMacio : 0, atrito: 0, restituicao: e, raioGiro: 0,
  correcaoNaPosicao: true, parMacio: true, ...(i === 0 ? { macio } : {}),
});

type Cena = { corpos: Corpo[]; contatos: ContatoImpulso[] };

function noChao(n: number, e: number, assim: boolean, prof: number): Cena {
  const a = corpo(v(0, 0, 0), assim ? v(0.2, -0.5, 0.1) : v(0, -1, 0), assim ? v(3, 20, 40) : v(0, 20, 0));
  const tortas = [v(0.1, 1, 0), v(-0.05, 1, 0.08), v(0, 1, -0.1)];
  const contatos = Array.from({ length: n }, (_, i) => {
    const ang = (2 * Math.PI * i) / n + (assim ? 0.3 * i : 0);
    return contato(a, null, v(0.02 * Math.cos(ang), -0.01, 0.02 * Math.sin(ang)), assim ? tortas[i]! : v(0, 1, 0), e, i, prof);
  });
  return { corpos: [a], contatos };
}

function entreBeys(n: number, e: number, assim: boolean, prof: number): Cena {
  const a = corpo(v(0, 0, 0), v(1, 0, 0), assim ? v(25, 300, -15) : v(0, 0, 0));
  const b = corpo(v(0.045, 0, 0), v(-1, 0, 0), assim ? v(-10, -250, 30) : v(0, 0, 0));
  const lugares = [v(0.0225, 0.004, 0.006), v(0.0225, -0.004, -0.006), v(0.0225, 0, 0.009)];
  const normais = assim ? [v(-1, 0.1, 0.2), v(-1, -0.15, -0.1), v(-1, 0.05, -0.25)] : [v(-1, 0, 0), v(-1, 0, 0), v(-1, 0, 0)];
  const contatos = Array.from({ length: n }, (_, i) => contato(a, b, add(lugares[i]!, assim ? v(0, 0.003 * i, 0) : v(0, 0, 0)), normais[i]!, e, i, prof));
  return { corpos: [a, b], contatos };
}

function vn(k: ContatoImpulso): number {
  const va = velocidadeNoPonto(k.a, sub(k.ponto, k.a.p));
  return dot(k.b ? sub(va, velocidadeNoPonto(k.b, sub(k.ponto, k.b.p))) : va, k.normal);
}

const energia = (cs: readonly Corpo[]): number => cs.reduce((s, c) => s + energiaCinetica(c), 0);
const translacao = (cs: readonly Corpo[]): Vec3 => cs.reduce((s, c) => add(s, scale(c.v, c.spec.massa)), v(0, 0, 0));

describe('par com ponto macio: o choque com vários pontos não cria energia cinética (sem atrito, salto depois)', () => {
  const casos = [2, 3].flatMap((n) => [0.5, 1].flatMap((e) => [false, true].flatMap((assim) => [-0.0001, 0.0003].flatMap((prof) =>
    (['chão', 'bey'] as const).map((par) => [par, n, e, assim ? 'assimétrica' : 'simétrica', prof] as const)))));
  const ganhos: string[] = [];
  afterAll(() => { process.stdout.write(`[macio-energia] ΔE/E: ${ganhos.join(' ')}\n`); });

  it.each(casos)('%s, %i pontos, e = %s, %s, macio a %s m', (par, n, e, geo, prof) => {
    const cena = (par === 'chão' ? noChao : entreBeys)(n, e, geo === 'assimétrica', prof);
    const antes = energia(cena.corpos), pAntes = translacao(cena.corpos);
    if (geo === 'assimétrica') expect(cena.contatos.some((k) => vn(k) > 0) && cena.contatos.some((k) => vn(k) < -0.05)).toBe(true);
    const { impulsos } = resolverManifold(cena.contatos, [{ chave: 0, inicio: 0, fim: n }], new Map(), CONTATO_PADRAO, DT);
    expect(impulsos.some((j) => j > 0)).toBe(true);
    ganhos.push(`${par}/${n}/${e}/${geo[0]}/${prof > 0 ? 'pen' : 'esp'}:${((energia(cena.corpos) / antes - 1) * 100).toFixed(3)}%`);
    expect(energia(cena.corpos)).toBeLessThanOrEqual(antes * (1 + 1e-9));
    if (par === 'bey') expect(Math.abs(sub(translacao(cena.corpos), pAntes).x)).toBeLessThan(1e-12);
  });
});
