// claude---(f2b-ligar) o preparar do laço de impulsos (impulsos.ts), separado para caber no limite de linhas:
// massas efetivas, base tangente, fatores de Contensou e velocidade-alvo na normal, com o estado do começo do tick.
//
// Velocidade-alvo na normal:
//  - penetrando (profundidade ≥ 0): quique (restituição acima de 5 cm/s) ou correção de Baumgarte
//    acima da folga, com a velocidade de correção limitada (não injeta energia num choque fundo);
//  - especulativo (profundidade < 0, ainda há folga): pode aproximar até fechar a folga no tick; se
//    vem rápido o bastante para fechar e quicar, quica já (menos nos pares com ponto macio: claude---(f2b-ligar)).

import { sub, scale, dot, cross, baseTangente } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import { aplicarImpulso, inversaInercia, omega, velocidadeNoPonto } from './corpo.ts';
import { fatoresContensou } from './contensou.ts';
import type { ContatoImpulso } from './impulsos.ts';
import { acoplamentoK12 } from './atrito-bloco.ts'; // claude---(f2b-ligar)
import { RIGIDO, alvoMacio, macioDoContato } from './macio.ts'; // claude---(f2b-ligar)
import type { Macio } from './macio.ts';
import { molaDe, TETO_MACIO } from './macio-par.ts';

export const BETA = 0.2;
export const FOLGA = 0.00002;
const LIMIAR_QUIQUE = 0.05;
/** teto da velocidade de correção da penetração, m/s */
const CORRECAO_MAXIMA = 1;

export interface Preparado { // claude---(manifold) exportado para os ganchos (bloco.ts)
  readonly k: ContatoImpulso;
  readonly rA: Vec3;
  readonly rB: Vec3;
  readonly t1: Vec3;
  readonly t2: Vec3;
  readonly mn: number;
  readonly m1: number;
  readonly m2: number;
  readonly mGiro: number;
  /** claude---(f2b-ligar) t1·K·t2: o acoplamento das duas tangentes no atrito em bloco (atrito-bloco.ts) */
  readonly k12: number;
  /** velocidade-alvo na normal, m/s. claude---(manifold) mutável: o manifold limita o alvo dos pontos que separam (warm-start.ts) */
  alvo: number;
  /** F̂ (1 sem Contensou) e o raio de giro do tick (a·M̂, ou o raioGiro do contato) */ // claude---(contensou)
  readonly fator: number;
  readonly raioGiro: number;
  jn: number;
  j1: number;
  j2: number;
  js: number;
  // claude---(f2b-ligar) contato macio (macio.ts, macio-par.ts)
  /** soft step do tick: RIGIDO (rígido, ou macio ainda especulativo) ou a mola do par penetrando */
  readonly mac: Macio;
  /** pares com ponto macio: alvo da restituição feita depois das passadas (restituir.ts): −e·vn0 se o ponto se
   *  aproximava (> 0 dispara), senão min(0, −vn0), o teto de Stewart. Fora deles, 0 */
  readonly salto: number;
  // claude---(arcade-choque) orçamento do par (impulsos.ts): os pontos do par e o impulso normal pedido sem o teto
  irmaos?: Preparado[];
  jnLivre: number;
}

export function velocidadeRelativa(p: Preparado): Vec3 {
  const va = velocidadeNoPonto(p.k.a, p.rA);
  return p.k.b ? sub(va, velocidadeNoPonto(p.k.b, p.rB)) : va;
}

export function aplicar(p: Preparado, J: Vec3): void {
  aplicarImpulso(p.k.a, p.rA, J);
  if (p.k.b) aplicarImpulso(p.k.b, p.rB, scale(J, -1));
}

/**
 * claude---(calibrar-pontas) Velocidade com que a folga fecha, para decidir se o especulativo quica já. Sem a opção, a do
 * ponto material (vn0, com ω×r). Com `quiqueGeometrico` (fisica.choqueQuiqueGeometrico) num par bey × bey: a dos centros
 * na normal. No flanco de um dente, ω×r dá ~7 m/s na normal com a folga fechando a ~0,3 m/s: o choque disparava com os
 * beys a 2–3 mm, e a perda num choque dependia do dt (55% a 1/2000, ~22% a 1/64000; revisão total, F1). Com os centros,
 * o dente que chega só pelo giro encosta no tick seguinte (penetrando) e quica ali, com a velocidade do ponto.
 */
export function aproximacaoDaFolga(k: ContatoImpulso, n: Vec3, vn0: number): number {
  const b = k.b;
  if (!b || !(k.a.spec.quiqueGeometrico || b.spec.quiqueGeometrico)) return vn0;
  return dot(sub(k.a.v, b.v), n);
}

export function preparar(k: ContatoImpulso, dt: number): Preparado {
  const { a, b, normal: n } = k;
  const rA = sub(k.ponto, a.p);
  const rB = b ? sub(k.ponto, b.p) : rA;
  const [t1, t2] = baseTangente(n);
  const massaEfetiva = (d: Vec3): number => {
    const ladoA = 1 / a.spec.massa + dot(d, cross(inversaInercia(a, cross(rA, d)), rA));
    return b ? 1 / (ladoA + (1 / b.spec.massa + dot(d, cross(inversaInercia(b, cross(rB, d)), rB)))) : 1 / ladoA;
  };
  const giroA = dot(n, inversaInercia(a, n));
  const mGiro = b ? 1 / (giroA + dot(n, inversaInercia(b, n))) : 1 / giroA;
  const p: Preparado = {
    k, rA, rB, t1, t2, mn: massaEfetiva(n), m1: massaEfetiva(t1), m2: massaEfetiva(t2), mGiro, alvo: 0,
    k12: acoplamentoK12(a, b, rA, rB, t1, t2), // claude---(f2b-ligar)
    fator: 1, raioGiro: k.raioGiro, jn: 0, j1: 0, j2: 0, js: 0, mac: RIGIDO, salto: 0, jnLivre: 0,
  };

  const v0 = velocidadeRelativa(p);
  const vn0 = dot(v0, n);
  // claude---(contensou) u = |v tangente| / (|ω·n|·a), uma vez por tick
  let fator = 1, raioGiro = k.raioGiro;
  if (k.contensou) {
    const tx = v0.x - n.x * vn0, ty = v0.y - n.y * vn0, tz = v0.z - n.z * vn0;
    const w = b ? sub(omega(a), omega(b)) : omega(a);
    const f = fatoresContensou(k.contensou.pressao, Math.sqrt(tx * tx + ty * ty + tz * tz), Math.abs(dot(w, n)) * k.contensou.raio);
    fator = k.tracao === undefined ? f.forca : f.forca * k.tracao; // claude---(arcade-feel) tração da ponta (só a batalha)
    raioGiro = k.contensou.raio * f.giro; // claude---(tirar-ponta-solta) sem teto do eixo
  }
  // claude---(f2b-ligar) ponto macio penetrando: a mola dá o alvo (sem quique nem Baumgarte). Especulativo, rígido com
  // alvo s/h (spec F2b §5.2, como o Box2D); no par com algum ponto macio, nenhum ponto quica no especulativo (senão o
  // metal quica antes de a borracha encostar: tests/sim/macio-especulativo.test.ts)
  // claude---(restituicao-velocidade) choque forte deforma e quica menos
  // claude---(troca-trig) raiz 4a sem pow
  const e = k.escoamento !== undefined && -vn0 > k.escoamento ? k.restituicao * Math.sqrt(Math.sqrt(k.escoamento / -vn0)) : k.restituicao;
  const quique = vn0 < -LIMIAR_QUIQUE ? -e * vn0 : 0;
  const salto = k.parMacio ? (quique > 0 ? quique : Math.min(0, -vn0)) : 0; // claude---(f2b-ligar)
  const mola = k.macio ? molaDe(k.macio, dt) : undefined; // sem mola (rígido demais para o passo): segue rígido
  if (mola && k.profundidade >= 0) {
    const mac = macioDoContato(mola.rigidez, mola.zeta, p.mn, dt);
    return { ...p, alvo: alvoMacio(k.profundidade, mac, TETO_MACIO), fator, raioGiro, mac, salto };
  }
  // claude---(f2b-ligar) especulativo de par com ponto macio: s/h, e o quique vira o salto feito depois das passadas
  if (k.parMacio && k.profundidade < 0) return { ...p, alvo: k.profundidade / dt, fator, raioGiro, salto };
  const alvo = k.profundidade >= 0
    // claude---(choque-encostado) encostado também: só a folga que fecha pela geometria quica
    ? k.correcaoNaPosicao ? (k.vnGeo !== undefined ? quiqueGeo(k, k.vnGeo) + (vn0 - k.vnGeo) : quique)
    : Math.max(quique, Math.min(k.correcaoMaxima ?? CORRECAO_MAXIMA, (BETA / dt) * Math.max(0, k.profundidade - FOLGA)))
    : k.vnGeo !== undefined ? k.profundidade / dt + (vn0 - k.vnGeo) // claude---(choque-geometrico) a velocidade fictícia do ponto no ar (vn0 − vnGeo) não conta
    // claude---(choque-especulativo) claude---(calibrar-pontas)
    : quique > 0 && !k.semQuique && aproximacaoDaFolga(k, n, vn0) * dt < k.profundidade ? quique : k.profundidade / dt;
  return { ...p, alvo, fator, raioGiro, salto };
}

// claude---(choque-encostado) o quique do bey × bey encostado com o fechamento geométrico: a restituição sobre a velocidade com que
// a folga fecha (vnGeo), não sobre a do ponto material, que no flanco de um dente girando passa de 7 m/s sem a folga fechar
function quiqueGeo(k: ContatoImpulso, vg: number): number {
  if (vg >= -LIMIAR_QUIQUE) return 0;
  const e = k.escoamento !== undefined && -vg > k.escoamento ? k.restituicao * Math.sqrt(Math.sqrt(k.escoamento / -vg)) : k.restituicao;
  return -e * vg;
}
