// claude---(choque-geometrico)
// Revisão total F1, passo 2. (1) profundidadeGirada é a profundidade com os dois corpos girados de verdade (o sentido de
// θ + giro·dt confere com o quatérnio). (2) No especulativo com vnGeo, a velocidade do ponto no ar não conta: sem fechar a
// folga pela geometria, nenhum impulso. (3) O toggle chega ao spec só ligado.
import { describe, it, expect } from 'vitest';
import { v, add, sub, scale, UP } from '../../src/core/vec3.ts';
import { rotate, conj, mul, fromAxisAngle } from '../../src/core/quat.ts';
import { atan2, hypot, senCos } from '../../src/core/trig/index.ts';
import { criarCorpo, eixo, giro } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { raioNoAngulo } from '../../src/sim/contorno.ts';
import { profundidadeGirada } from '../../src/sim/fechamento-geo.ts';
import { preparar } from '../../src/sim/preparar.ts';
import type { ContatoImpulso } from '../../src/sim/impulsos.ts';
import { DT } from '../../src/sim/mundo.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancada } from '../../src/tools/bancada/duelo.ts';
import { specTeste } from './apoio.ts';

const dados = await carregarDadosNode();
const banc = criarBancada(dados);

/** Profundidade de P (faixa f, ângulo θ do quadro de P) em A, recalculada do zero. */
function profundidade(P: Corpo, A: Corpo, fi: number, theta: number, fa: number, radial: number): number {
  const f = P.spec.contorno[fi]!, exP = rotate(P.q, v(1, 0, 0)), ezP = rotate(P.q, v(0, 0, 1));
  const centro = add(P.p, scale(eixo(P), (f.y0 + f.y1) / 2 - P.spec.l));
  const sc = senCos(theta), r = raioNoAngulo(f, theta);
  const q = rotate(conj(A.q), sub(add(centro, add(scale(exP, r * sc.cos), scale(ezP, r * sc.sen))), A.p));
  return (raioNoAngulo(A.spec.contorno[fa]!, atan2(q.z, q.x)) - hypot(q.x, q.z)) * radial;
}

function corpo(id: string, x: number, w: number): Corpo {
  const c = criarCorpo(banc.spec(id));
  c.p = v(x, c.spec.l, 0); c.L = v(0, w * c.spec.I3, 0); c.ativo = true;
  return c;
}

describe('fechamento geométrico da folga', () => {
  it('a profundidade girada é a dos dois corpos girados de giro·dt', () => {
    for (const [wP, wA] of [[500, 0], [0, -450], [520, -480]] as const) {
      const P = corpo('storm-pegasus-105rf', 0, wP), A = corpo('rock-leone-145wb', 0.045, wA);
      const fi = P.spec.contorno.findIndex((f) => f.y0 <= 0.02 && f.y1 > 0.02), fa = A.spec.contorno.findIndex((f) => f.y0 <= 0.02 && f.y1 > 0.02);
      for (const theta of [-0.2, 0, 0.13]) {
        const dt = 1 / 2000, previsto = profundidadeGirada(P, A, P.spec.contorno[fi]!, theta, A.spec.contorno[fa]!, 1, dt);
        const P2 = { ...P, q: mul(fromAxisAngle(UP, giro(P) * dt), P.q) }, A2 = { ...A, q: mul(fromAxisAngle(UP, giro(A) * dt), A.q) };
        // θ é a direção fixa no mundo; no quadro de P girado ela fica em θ + α
        expect(previsto).toBeCloseTo(profundidade(P2, A2, fi, theta + giro(P) * dt, fa, 1), 9);
      }
    }
  });

  it('especulativo com vnGeo: a velocidade do ponto no ar não dá impulso se a folga não fecha', () => {
    const c = criarCorpo(specTeste()); c.p = v(0, c.spec.l, 0); c.v = v(0, -1, 0); c.ativo = true;
    const k: ContatoImpulso = {
      a: c, b: null, ponto: add(c.p, v(0, -c.spec.l, 0)), normal: UP, profundidade: -0.003, atrito: 0, restituicao: 0.5, raioGiro: 0, correcaoNaPosicao: true,
      vnGeo: -0.3
    };
    const p = preparar(k, DT);
    expect(p.alvo).toBeCloseTo(-0.003 / DT + (-1 - -0.3), 9); // vn0 = −1 ≥ alvo: nenhum impulso
    expect(-1).toBeGreaterThanOrEqual(p.alvo);
    expect(preparar({ ...k, vnGeo: -8 }, DT).alvo).toBeGreaterThan(-1); // a geometria fecha além da folga: segura
  });

  // claude---(choque-encostado) encostado (profundidade ≥ 0, correção na posição): o quique sai da velocidade da folga, não do ponto
  it('encostado com vnGeo: o dente girando sem a folga fechar não quica', () => {
    const c = criarCorpo(specTeste()); c.p = v(0, c.spec.l, 0); c.v = v(0, -1, 0); c.ativo = true;
    const k: ContatoImpulso = {
      a: c, b: null, ponto: add(c.p, v(0, -c.spec.l, 0)), normal: UP, profundidade: 0.0003, atrito: 0, restituicao: 0.5, raioGiro: 0, correcaoNaPosicao: true,
      vnGeo: 0.01
    };
    expect(-1).toBeGreaterThanOrEqual(preparar(k, DT).alvo); // vn0 = −1 (ponto), mas a folga abre: nenhum impulso
    const fecha = preparar({ ...k, vnGeo: -0.4 }, DT).alvo; // a folga fecha a 0,4 m/s: quica 0,5·0,4 além do ponto
    expect(fecha).toBeCloseTo(0.2 + (-1 - -0.4), 9);
    expect(preparar({ ...k, vnGeo: undefined }, DT).alvo).toBeCloseTo(0.5, 9); // sem vnGeo: o quique de hoje, pelo ponto
  });

  it('o toggle chega ao spec só quando ligado', () => {
    expect(banc.spec('storm-pegasus-105rf').fechamentoGeometrico).toBeUndefined();
    const ligado = criarBancada({ ...dados, tuning: { ...dados.tuning, 'fisica.choqueFechamentoGeometrico': 1 } });
    expect(ligado.spec('storm-pegasus-105rf').fechamentoGeometrico).toBe(true);
  });
});
