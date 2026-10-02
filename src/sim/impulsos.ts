// claude---(sim-impulsos)
// Laço único de impulsos sequenciais (estilo Box2D/Catto) para todos os contatos do tick: ponta × chão,
// contorno × chão e bey × bey. Primeiro prepara todos (massas efetivas e velocidade-alvo, com o estado
// do começo do tick); depois, em ITERACOES passadas, cada contato aplica normal → atrito de Coulomb em
// disco (|jt| ≤ μ·jn) → atrito de giro (|js| ≤ μ·jn·raioGiro). Os impulsos são acumulados e limitados.
// claude---(contensou) na ponta, os dois limites vêm acoplados (Contensou): |jt| ≤ μ·jn·F̂(u) e |js| ≤ μ·jn·a·M̂(u),
// com u calculado uma vez no preparar, com as velocidades do começo do tick (dentro das iterações o limite
// perseguiria a si mesmo). Sem `contensou` (roda, contorno, bey × bey), F̂ = 1 e o raioGiro de sempre.
// Com um contato só no chão, as contas são as mesmas do 1A, na mesma ordem (o portão é bit a bit).
//
// Velocidade-alvo na normal:
//  - penetrando (profundidade ≥ 0): quique (restituição acima de 5 cm/s) ou correção de Baumgarte
//    acima da folga, com a velocidade de correção limitada (não injeta energia num choque fundo);
//  - especulativo (profundidade < 0, ainda há folga): pode aproximar até fechar a folga no tick; se
//    vem rápido o bastante para fechar e quicar, quica já.

import { add, sub, scale, dot, cross, baseTangente } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { Corpo } from './corpo.ts';
import { aplicarImpulso, inversaInercia, omega, velocidadeNoPonto } from './corpo.ts';
import { fatoresContensou } from './contensou.ts';
import type { Pressao } from './contensou.ts';

const ITERACOES = 4;
const BETA = 0.2;
const FOLGA = 0.00002;
const LIMIAR_QUIQUE = 0.05;
/** teto da velocidade de correção da penetração, m/s */
const CORRECAO_MAXIMA = 1;

export interface ContatoImpulso {
  readonly a: Corpo;
  /** o outro corpo; null = o chão */
  readonly b: Corpo | null;
  /** ponto de aplicação, mundo */
  readonly ponto: Vec3;
  /** normal unitária, de b (ou do chão) para a */
  readonly normal: Vec3;
  /** > 0: penetração; < 0: folga (contato especulativo). m */
  readonly profundidade: number;
  readonly atrito: number;
  readonly restituicao: number;
  // claude---(restituicao-velocidade)
  /** velocidade de escoamento, m/s: acima dela e cai com (vY/v)^(1/4) (Johnson 1985, §11.4) */
  readonly escoamento?: number;
  /** raio efetivo do atrito de giro em torno da normal, m (0 = sem) */
  readonly raioGiro: number;
  /**
   * true: a penetração se corrige na posição (corrigirPosicoes, depois de integrar), sem velocidade de
   * correção; assim a correção não vira energia cinética. Usado no bey × bey.
   */
  readonly correcaoNaPosicao?: boolean;
  // claude---(contensou)
  /** ponta: raio do contato (m), pressão e teto do raio de giro (ponta solta). Liga o atrito de Contensou */
  readonly contensou?: { readonly raio: number; readonly pressao: Pressao; readonly tetoGiro: number };
}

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
  /** velocidade-alvo na normal, m/s. claude---(manifold) mutável: o manifold limita o alvo dos pontos que separam (warm-start.ts) */
  alvo: number;
  /** F̂ (1 sem Contensou) e o raio de giro do tick (a·M̂, ou o raioGiro do contato) */ // claude---(contensou)
  readonly fator: number;
  readonly raioGiro: number;
  jn: number;
  j1: number;
  j2: number;
  js: number;
}

function velocidadeRelativa(p: Preparado): Vec3 {
  const va = velocidadeNoPonto(p.k.a, p.rA);
  return p.k.b ? sub(va, velocidadeNoPonto(p.k.b, p.rB)) : va;
}

function aplicar(p: Preparado, J: Vec3): void {
  aplicarImpulso(p.k.a, p.rA, J);
  if (p.k.b) aplicarImpulso(p.k.b, p.rB, scale(J, -1));
}

function preparar(k: ContatoImpulso, dt: number): Preparado {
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
    fator: 1, raioGiro: k.raioGiro, jn: 0, j1: 0, j2: 0, js: 0,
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
  // claude---(restituicao-velocidade) choque forte deforma e quica menos
  const e = k.escoamento !== undefined && -vn0 > k.escoamento ? k.restituicao * (k.escoamento / -vn0) ** 0.25 : k.restituicao;
  const quique = vn0 < -LIMIAR_QUIQUE ? -e * vn0 : 0;
  const alvo = k.profundidade >= 0
    ? k.correcaoNaPosicao ? quique : Math.max(quique, Math.min(CORRECAO_MAXIMA, (BETA / dt) * Math.max(0, k.profundidade - FOLGA)))
    : quique > 0 && vn0 * dt < k.profundidade ? quique : k.profundidade / dt;
  return { ...p, alvo, fator, raioGiro };
}

function passada(p: Preparado): void {
  const { a, b, normal: n, atrito: mu } = p.k;
  const novoJn = Math.max(0, p.jn + p.mn * (p.alvo - dot(velocidadeRelativa(p), n)));
  aplicar(p, scale(n, novoJn - p.jn));
  p.jn = novoJn;

  const vc = velocidadeRelativa(p);
  let a1 = p.j1 - p.m1 * dot(vc, p.t1);
  let a2 = p.j2 - p.m2 * dot(vc, p.t2);
  const modulo = Math.sqrt(a1 * a1 + a2 * a2);
  const limiteT = mu * p.jn * p.fator; // claude---(contensou) F̂ = 1 sem Contensou: o mesmo número de antes
  if (modulo > limiteT) {
    a1 *= limiteT / modulo;
    a2 *= limiteT / modulo;
  }
  aplicar(p, add(scale(p.t1, a1 - p.j1), scale(p.t2, a2 - p.j2)));
  p.j1 = a1;
  p.j2 = a2;

  const limite = mu * p.jn * p.raioGiro; // claude---(contensou)
  const w = b ? sub(omega(a), omega(b)) : omega(a);
  const novoJs = Math.max(-limite, Math.min(limite, p.js - p.mGiro * dot(w, n)));
  a.L = add(a.L, scale(n, novoJs - p.js));
  if (b) b.L = sub(b.L, scale(n, novoJs - p.js));
  p.js = novoJs;
}

/** Resolve os contatos juntos e devolve o impulso normal de cada um no passo, N·s.
 * claude---(manifold) ganchos (sem ganchos, o laço de antes): ver GanchosLaco no fim do arquivo. */
export function resolverContatos(contatos: readonly ContatoImpulso[], dt: number, ganchos: GanchosLaco = {}): number[] {
  const preparados = contatos.map((k) => preparar(k, dt));
  const { inicio, antes, fim } = ganchos; // claude---(manifold)
  if (inicio) preparados.forEach((p, i) => aquecer(p, inicio[i] ?? null)); // claude---(manifold)
  antes?.(preparados); // claude---(manifold)
  for (let it = 0; it < ITERACOES; it++) for (const p of preparados) passada(p);
  if (fim) for (const p of preparados) fim.push({ jn: p.jn, jt: add(scale(p.t1, p.j1), scale(p.t2, p.j2)) }); // claude---(manifold)
  return preparados.map((p) => p.jn);
}

/** Correção de penetração na posição (contatos com correcaoNaPosicao): separa os dois ao longo da
 * normal, β da penetração acima da folga, dividido pelo inverso das massas. Chamar depois de integrar. */
export function corrigirPosicoes(contatos: readonly ContatoImpulso[]): void {
  for (const k of contatos) {
    if (!k.correcaoNaPosicao || k.profundidade <= FOLGA) continue;
    const ia = 1 / k.a.spec.massa, ib = k.b ? 1 / k.b.spec.massa : 0;
    const d = (BETA * (k.profundidade - FOLGA)) / (ia + ib);
    k.a.p = add(k.a.p, scale(k.normal, d * ia));
    if (k.b) k.b.p = sub(k.b.p, scale(k.normal, d * ib));
  }
}

// claude---(manifold) ganchos do manifold e do warm start (warm-start.ts, bloco.ts)
/** Impulso de um contato: normal (N·s) e tangente (vetor do mundo, N·s; a base tangente muda com a normal). */
export interface Aquecimento { readonly jn: number; readonly jt: Vec3 }

export interface GanchosLaco {
  /** impulso de partida de cada contato (warm start), aplicado depois de preparar todos; null = do zero */
  readonly inicio?: readonly (Aquecimento | null)[];
  /** depois do warm start, antes das passadas (a solução em bloco do manifold: lê k, rA, rB, alvo; escreve jn) */
  readonly antes?: (preparados: readonly Preparado[]) => void;
  /** recebe o impulso final de cada contato, na ordem dos contatos */
  readonly fim?: Aquecimento[];
}

/** Começa o contato do impulso dado: a tangente vai para a base desta normal; a passada limita depois. */
function aquecer(p: Preparado, g: Aquecimento | null): void {
  if (!g) return;
  p.jn = g.jn;
  p.j1 = dot(g.jt, p.t1);
  p.j2 = dot(g.jt, p.t2);
  aplicar(p, add(scale(p.k.normal, p.jn), add(scale(p.t1, p.j1), scale(p.t2, p.j2))));
}
