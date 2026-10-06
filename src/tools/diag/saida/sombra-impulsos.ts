// claude---(diag-saida)
// Sombra instrumentada do laço de impulsos (src/sim/impulsos.ts): as mesmas contas, na mesma ordem, mais o
// registro por contato (e aplicado, quique, alvo, jn, impulso tangencial, js) e a energia que cada parte do
// impulso põe ou tira (normal, atrito, giro). Só diagnóstico: rastro.ts confere bit a bit contra o passo real.

import { add, sub, scale, dot, cross, baseTangente } from '../../../core/vec3.ts';
import type { Vec3 } from '../../../core/vec3.ts';
import type { Corpo } from '../../../sim/corpo.ts';
import { aplicarImpulso, eixo, energiaCinetica, inversaInercia, omega, velocidadeNoPonto } from '../../../sim/corpo.ts';
import { fatoresContensou } from '../../../sim/contensou.ts';
import type { ContatoImpulso } from '../../../sim/impulsos.ts';

// as constantes de impulsos.ts (não exportadas lá)
const ITERACOES = 4, BETA = 0.2, FOLGA = 0.00002, LIMIAR_QUIQUE = 0.05, CORRECAO_MAXIMA = 1;

export interface RegistroImpulso {
  readonly k: ContatoImpulso;
  /** velocidade normal no ponto antes do laço, m/s (< 0: aproximando) */
  readonly vn0: number;
  /** velocidade tangente no ponto antes do laço, m/s */
  readonly vt0: number;
  /** vn0 separado: centros de massa, giro de a (ω_a × r_a)·n e giro de b, m/s */
  readonly vnCentros: number; readonly vnGiroA: number; readonly vnGiroB: number;
  /** cosseno entre a normal e a direção circunferencial de a e de b no ponto (0 = a normal é perpendicular à borda girando) */
  readonly cosBordaA: number; readonly cosBordaB: number;
  /** restituição aplicada e(v) */
  readonly e: number;
  /** velocidade de saída pedida pelo quique, m/s */
  readonly quique: number;
  /** velocidade de saída pedida pela correção de Baumgarte, m/s */
  readonly baumgarte: number;
  /** alvo final na normal, m/s */
  readonly alvo: number;
  /** F̂ de Contensou (1 sem) */
  readonly fator: number;
  jn: number; j1: number; j2: number; js: number;
  /** energia cinética posta pelo impulso normal, pelo atrito tangente e pelo atrito de giro, J */
  dEn: number; dEt: number; dEs: number;
  /** parte de translação (½·m·v²) do que o impulso normal e o atrito tangente puseram, J */
  dTn: number; dTt: number;
}

interface Prep extends RegistroImpulso { rA: Vec3; rB: Vec3; t1: Vec3; t2: Vec3; mn: number; m1: number; m2: number; mGiro: number; raioGiro: number }

const ec = (p: Prep): number => energiaCinetica(p.k.a) + (p.k.b ? energiaCinetica(p.k.b) : 0);
const et = (c: Corpo): number => 0.5 * c.spec.massa * dot(c.v, c.v);
const etp = (p: Prep): number => et(p.k.a) + (p.k.b ? et(p.k.b) : 0);

function vrel(p: Prep): Vec3 {
  const va = velocidadeNoPonto(p.k.a, p.rA);
  return p.k.b ? sub(va, velocidadeNoPonto(p.k.b, p.rB)) : va;
}

function aplicar(p: Prep, J: Vec3): void {
  aplicarImpulso(p.k.a, p.rA, J);
  if (p.k.b) aplicarImpulso(p.k.b, p.rB, scale(J, -1));
}

function preparar(k: ContatoImpulso, dt: number): Prep {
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
  const va = velocidadeNoPonto(a, rA);
  const v0 = b ? sub(va, velocidadeNoPonto(b, rB)) : va;
  const vn0 = dot(v0, n);
  const vnCentros = dot(b ? sub(a.v, b.v) : a.v, n);
  const vnGiroA = dot(cross(omega(a), rA), n), vnGiroB = b ? -dot(cross(omega(b), rB), n) : 0;
  const cosBorda = (c: Corpo, r: Vec3): number => {
    const t = cross(eixo(c), r), l = Math.sqrt(dot(t, t));
    return l > 0 ? dot(t, n) / l : 0;
  };
  const cosBordaA = cosBorda(a, rA), cosBordaB = b ? cosBorda(b, rB) : 0;
  const tx = v0.x - n.x * vn0, ty = v0.y - n.y * vn0, tz = v0.z - n.z * vn0;
  const vt0 = Math.sqrt(tx * tx + ty * ty + tz * tz);
  let fator = 1, raioGiro = k.raioGiro;
  if (k.contensou) {
    const w = b ? sub(omega(a), omega(b)) : omega(a);
    const f = fatoresContensou(k.contensou.pressao, vt0, Math.abs(dot(w, n)) * k.contensou.raio);
    fator = f.forca;
    raioGiro = k.contensou.raio * f.giro; // claude---(tirar-ponta-solta)
  }
  const e = k.escoamento !== undefined && -vn0 > k.escoamento ? k.restituicao * (k.escoamento / -vn0) ** 0.25 : k.restituicao;
  const quique = vn0 < -LIMIAR_QUIQUE ? -e * vn0 : 0;
  const baumgarte = Math.min(CORRECAO_MAXIMA, (BETA / dt) * Math.max(0, k.profundidade - FOLGA));
  const alvo = k.profundidade >= 0
    ? k.correcaoNaPosicao ? quique : Math.max(quique, baumgarte)
    : quique > 0 && vn0 * dt < k.profundidade ? quique : k.profundidade / dt;
  return {
    k, rA, rB, t1, t2, mn: massaEfetiva(n), m1: massaEfetiva(t1), m2: massaEfetiva(t2), mGiro, raioGiro,
    vn0, vt0, vnCentros, vnGiroA, vnGiroB, cosBordaA, cosBordaB, e, quique, baumgarte: k.correcaoNaPosicao ? 0 : baumgarte, alvo, fator,
    jn: 0, j1: 0, j2: 0, js: 0, dEn: 0, dEt: 0, dEs: 0, dTn: 0, dTt: 0,
  };
}

function passada(p: Prep): void {
  const { a, b, normal: n, atrito: mu } = p.k;
  let e0 = ec(p), t0 = etp(p);
  const novoJn = Math.max(0, p.jn + p.mn * (p.alvo - dot(vrel(p), n)));
  aplicar(p, scale(n, novoJn - p.jn));
  p.jn = novoJn;
  let e1 = ec(p), t1 = etp(p); p.dEn += e1 - e0; p.dTn += t1 - t0; e0 = e1; t0 = t1;

  const vc = vrel(p);
  let a1 = p.j1 - p.m1 * dot(vc, p.t1);
  let a2 = p.j2 - p.m2 * dot(vc, p.t2);
  const modulo = Math.sqrt(a1 * a1 + a2 * a2);
  const limiteT = mu * p.jn * p.fator;
  if (modulo > limiteT) { a1 *= limiteT / modulo; a2 *= limiteT / modulo; }
  aplicar(p, add(scale(p.t1, a1 - p.j1), scale(p.t2, a2 - p.j2)));
  p.j1 = a1; p.j2 = a2;
  e1 = ec(p); t1 = etp(p); p.dEt += e1 - e0; p.dTt += t1 - t0; e0 = e1;

  const limite = mu * p.jn * p.raioGiro;
  const w = b ? sub(omega(a), omega(b)) : omega(a);
  const novoJs = Math.max(-limite, Math.min(limite, p.js - p.mGiro * dot(w, n)));
  a.L = add(a.L, scale(n, novoJs - p.js));
  if (b) b.L = sub(b.L, scale(n, novoJs - p.js));
  p.js = novoJs;
  e1 = ec(p); p.dEs += e1 - e0;
}

/** O mesmo que resolverContatos, mas devolve o registro de cada contato. Muta os corpos dos contatos. */
export function resolverComRegistro(contatos: readonly ContatoImpulso[], dt: number): RegistroImpulso[] {
  const preps = contatos.map((k) => preparar(k, dt));
  for (let it = 0; it < ITERACOES; it++) for (const p of preps) passada(p);
  return preps;
}
