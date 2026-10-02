// claude---(f2b-ligar) o preparar do laço de impulsos (impulsos.ts), separado para caber no limite de linhas:
// massas efetivas, base tangente, fatores de Contensou e velocidade-alvo na normal, com o estado do começo do tick.
//
// Velocidade-alvo na normal:
//  - penetrando (profundidade ≥ 0): quique (restituição acima de 5 cm/s) ou correção de Baumgarte
//    acima da folga, com a velocidade de correção limitada (não injeta energia num choque fundo);
//  - especulativo (profundidade < 0, ainda há folga): pode aproximar até fechar a folga no tick; se
//    vem rápido o bastante para fechar e quicar, quica já.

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
  /** ponto macio especulativo: não segura (sem impulso nem atrito) até penetrar; o bloco o deixa de fora */
  readonly solto: boolean;
}

export function velocidadeRelativa(p: Preparado): Vec3 {
  const va = velocidadeNoPonto(p.k.a, p.rA);
  return p.k.b ? sub(va, velocidadeNoPonto(p.k.b, p.rB)) : va;
}

export function aplicar(p: Preparado, J: Vec3): void {
  aplicarImpulso(p.k.a, p.rA, J);
  if (p.k.b) aplicarImpulso(p.k.b, p.rB, scale(J, -1));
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
    fator: 1, raioGiro: k.raioGiro, jn: 0, j1: 0, j2: 0, js: 0, mac: RIGIDO, solto: false,
  };

  const v0 = velocidadeRelativa(p);
  const vn0 = dot(v0, n);
  // claude---(contensou) u = |v tangente| / (|ω·n|·a), uma vez por tick
  let fator = 1, raioGiro = k.raioGiro;
  if (k.contensou) {
    const tx = v0.x - n.x * vn0, ty = v0.y - n.y * vn0, tz = v0.z - n.z * vn0;
    const w = b ? sub(omega(a), omega(b)) : omega(a);
    const f = fatoresContensou(k.contensou.pressao, Math.sqrt(tx * tx + ty * ty + tz * tz), Math.abs(dot(w, n)) * k.contensou.raio);
    fator = f.forca;
    raioGiro = Math.min(k.contensou.raio * f.giro, k.contensou.tetoGiro);
  }
  // claude---(f2b-ligar) par macio: a mola dá o alvo (o ζ já é a restituição; sem quique nem Baumgarte). Especulativo:
  // não segura (macio-par.ts explica; voltar ao s/h do Box2D é trocar a linha do solto por alvo = profundidade/dt)
  const mola = k.macio ? molaDe(k.macio, dt) : undefined; // sem mola (rígido demais para o passo): segue rígido
  if (mola) {
    if (k.profundidade < 0) return { ...p, alvo: -Infinity, fator, raioGiro, solto: true };
    const mac = macioDoContato(mola.rigidez, mola.zeta, p.mn, dt);
    return { ...p, alvo: alvoMacio(k.profundidade, mac, TETO_MACIO), fator, raioGiro, mac };
  }
  // claude---(restituicao-velocidade) choque forte deforma e quica menos
  const e = k.escoamento !== undefined && -vn0 > k.escoamento ? k.restituicao * (k.escoamento / -vn0) ** 0.25 : k.restituicao;
  const quique = vn0 < -LIMIAR_QUIQUE ? -e * vn0 : 0;
  const alvo = k.profundidade >= 0
    ? k.correcaoNaPosicao ? quique : Math.max(quique, Math.min(CORRECAO_MAXIMA, (BETA / dt) * Math.max(0, k.profundidade - FOLGA)))
    : quique > 0 && vn0 * dt < k.profundidade ? quique : k.profundidade / dt;
  return { ...p, alvo, fator, raioGiro };
}
