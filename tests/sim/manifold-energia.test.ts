// claude---(manifold)
// Energia no choque com vários pontos do mesmo par (revisão do Astra): com o alvo de restituição por ponto,
// um ponto que estava separando e que o acoplamento empurra de volta recebia impulso e a energia subia
// (8,8% num choque de 2 pontos com e = 1). Sem atrito, nenhum choque pode criar energia cinética:
// 2 e 3 pontos, e ∈ {0; 0,5; 1}, geometria simétrica e assimétrica, contra o chão e contra outro bey.
import { describe, it, expect, afterAll } from 'vitest';
import { v, norm, add, sub, scale, dot } from '../../src/core/vec3.ts';
import type { Vec3 } from '../../src/core/vec3.ts';
import { criarCorpo, energiaCinetica, inercia, velocidadeNoPonto } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import type { ContatoImpulso } from '../../src/sim/impulsos.ts';
import { resolverManifold } from '../../src/sim/warm-start.ts';
import { CONTATO_PADRAO } from '../../src/sim/manifold.ts';
import { DT } from '../../src/sim/mundo.ts';
import { specTeste } from './apoio.ts';

function corpo(p: Vec3, vel: Vec3, w: Vec3): Corpo {
  const c = criarCorpo(specTeste());
  c.p = p;
  c.v = vel;
  c.L = inercia(c, w);
  c.ativo = true;
  return c;
}

const contato = (a: Corpo, b: Corpo | null, ponto: Vec3, normal: Vec3, e: number): ContatoImpulso => ({
  a, b, ponto, normal: norm(normal), profundidade: 0, atrito: 0, restituicao: e, raioGiro: 0, correcaoNaPosicao: true,
});

type Cena = { corpos: Corpo[]; contatos: ContatoImpulso[] };

/** chão: pontos num círculo de 20 mm, 10 mm abaixo do centro; assimétrica = tombando, de lado, normais tortas */
function noChao(n: number, e: number, assimetrica: boolean): Cena {
  const a = corpo(v(0, 0, 0), assimetrica ? v(0.2, -0.5, 0.1) : v(0, -1, 0), assimetrica ? v(3, 20, 40) : v(0, 20, 0));
  const tortas = [v(0.1, 1, 0), v(-0.05, 1, 0.08), v(0, 1, -0.1)];
  const contatos = Array.from({ length: n }, (_, i) => {
    const ang = (2 * Math.PI * i) / n + (assimetrica ? 0.3 * i : 0);
    return contato(a, null, v(0.02 * Math.cos(ang), -0.01, 0.02 * Math.sin(ang)), assimetrica ? tortas[i]! : v(0, 1, 0), e);
  });
  return { corpos: [a], contatos };
}

/** bey × bey: B a 45 mm em +x; pontos na roda, em alturas e lados diferentes; normal de B para A */
function entreBeys(n: number, e: number, assimetrica: boolean): Cena {
  const a = corpo(v(0, 0, 0), v(1, 0, 0), assimetrica ? v(25, 300, -15) : v(0, 0, 0));
  const b = corpo(v(0.045, 0, 0), v(-1, 0, 0), assimetrica ? v(-10, -250, 30) : v(0, 0, 0));
  const lugares = [v(0.0225, 0.004, 0.006), v(0.0225, -0.004, -0.006), v(0.0225, 0, 0.009)];
  const normais = assimetrica ? [v(-1, 0.1, 0.2), v(-1, -0.15, -0.1), v(-1, 0.05, -0.25)] : [v(-1, 0, 0), v(-1, 0, 0), v(-1, 0, 0)];
  const contatos = Array.from({ length: n }, (_, i) => contato(a, b, add(lugares[i]!, assimetrica ? v(0, 0.003 * i, 0) : v(0, 0, 0)), normais[i]!, e));
  return { corpos: [a, b], contatos };
}

/** velocidade normal relativa no ponto (> 0: separando) */
function vn(k: ContatoImpulso): number {
  const va = velocidadeNoPonto(k.a, sub(k.ponto, k.a.p));
  return dot(k.b ? sub(va, velocidadeNoPonto(k.b, sub(k.ponto, k.b.p))) : va, k.normal);
}

const energia = (cs: readonly Corpo[]): number => cs.reduce((s, c) => s + energiaCinetica(c), 0);
const translacao = (cs: readonly Corpo[]): Vec3 => cs.reduce((s, c) => add(s, scale(c.v, c.spec.massa)), v(0, 0, 0));

describe('manifold: o choque com vários pontos não cria energia cinética (sem atrito)', () => {
  const casos = [2, 3].flatMap((n) => [0, 0.5, 1].flatMap((e) => [false, true].flatMap((assim) =>
    (['chão', 'bey'] as const).map((par) => [par, n, e, assim ? 'assimétrica' : 'simétrica'] as const))));
  const ganhos: string[] = [];
  afterAll(() => { process.stdout.write(`[energia] ΔE/E por caso: ${ganhos.join(' ')}\n`); });

  it.each(casos)('%s, %i pontos, e = %s, %s', (par, n, e, geo) => {
    const cena = (par === 'chão' ? noChao : entreBeys)(n, e, geo === 'assimétrica');
    const antes = energia(cena.corpos), pAntes = translacao(cena.corpos);
    // a assimétrica é o caso do defeito: um ponto se aproxima e outro já separa
    if (geo === 'assimétrica') expect(cena.contatos.some((k) => vn(k) > 0) && cena.contatos.some((k) => vn(k) < -0.05)).toBe(true);
    const { impulsos } = resolverManifold(cena.contatos, [{ chave: 0, inicio: 0, fim: n }], new Map(), CONTATO_PADRAO, DT);
    expect(impulsos.some((j) => j > 0)).toBe(true); // houve choque
    ganhos.push(`${par}/${n}/${e}/${geo[0]}:${((energia(cena.corpos) / antes - 1) * 100).toFixed(3)}%`);
    expect(energia(cena.corpos)).toBeLessThanOrEqual(antes * (1 + 1e-9));
    if (par === 'bey') expect(Math.abs(sub(translacao(cena.corpos), pAntes).x)).toBeLessThan(1e-12); // ação e reação
  });
});
