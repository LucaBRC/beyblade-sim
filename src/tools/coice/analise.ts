// claude---(coice-falso)
// Análise de um ponto do manifold bey × bey (src/sim/manifold-beys.ts) com o estado de ANTES do passo:
//  - vn0 = (v_a − v_b)(ponto)·n separado em centros, giro do alvo (quem dá a normal, A) e giro do
//    penetrante (P, a amostra); no sinal do contato (n de b para a; < 0 aproximando);
//  - etiquetas do lugar: setor vazio na rampa do alvo, quina (a rampa troca de sinal), ponto especulativo,
//    P localmente circular, teto de 60° e vizinho fora do contorno na diferença vertical;
//  - normais de referência: n ⊥ θ̂_P (P circular: na tangência a normal é ⊥ à borda de P, como o
//    contato-roda-chao.ts faz no chão) e a rampa do alvo por diferença central (sem a quina da interpolação).

import { v, sub, scale, dot, cross, len, norm } from '../../core/vec3.ts';
import type { Vec3 } from '../../core/vec3.ts';
import { rotate } from '../../core/quat.ts';
import type { BeySpec, FaixaContorno } from '../../sim/bey-spec.ts';
import type { Corpo } from '../../sim/corpo.ts';
import { eixo, omega } from '../../sim/corpo.ts';
import { normalNoPonto, raioNoAngulo } from '../../sim/contorno.ts';
import type { Amostra } from '../../sim/manifold-beys.ts';

const DOIS_PI = 2 * Math.PI;
const DY_PERFIL = 0.0015; // o de contorno.ts
const TETO = Math.tan(Math.PI / 3);
/** P é "circular" no ponto se as amostras i−1..j+1 variam menos que isto, m */
export const TOLERANCIA_CIRCULAR = 0.0001;

export interface Registro {
  readonly jn: number;
  /** normal usada (de b para a) e o ângulo dela com a vertical, graus */
  readonly n: Vec3;
  readonly anguloVertical: number;
  readonly vn0: number;
  readonly vnCentros: number;
  readonly vnGiroAlvo: number;
  readonly vnGiroPen: number;
  /** rampa em θ do alvo usada (r'/r) e a de P na amostra */
  readonly kAlvo: number;
  readonly kPen: number;
  readonly setorVazio: boolean;
  readonly quina: boolean;
  readonly especulativo: boolean;
  readonly penCircular: boolean;
  readonly dyBruto: number;
  readonly dyTeto: boolean;
  readonly foraContorno: boolean;
  /** vn de giro (alvo + penetrante) com a normal ⊥ θ̂_P e com a rampa central do alvo */
  readonly vnGiroPerpP: number;
  readonly vnGiroCentral: number;
  /** ângulo entre a normal usada e −(normal própria de P no ponto), graus */
  readonly erroNormalP: number;
  /** claude---(coice-falso) a normal usada não é a de A no ponto (normal-contato.ts deu a da face de P) */
  readonly faceDeP: boolean;
}

function posicao(f: FaixaContorno, theta: number): { i: number; j: number; t: number } {
  const n = f.raios.length;
  let u = (theta / DOIS_PI) * n;
  u -= Math.floor(u / n) * n;
  const i = Math.floor(u) % n;
  return { i, j: (i + 1) % n, t: u - Math.floor(u) };
}
const raio = (f: FaixaContorno, k: number): number => f.raios[((k % f.raios.length) + f.raios.length) % f.raios.length] as number;

function raioNaAltura(spec: BeySpec, y: number, theta: number): number {
  for (const f of spec.contorno) if (y >= f.y0 && y < f.y1) return raioNoAngulo(f, theta);
  return 0;
}

/** Rampa r'/r em θ por diferença central nas amostras i e j, interpolada (a curva sem a quina do linear). */
function rampaCentral(f: FaixaContorno, theta: number): number {
  const { i, j, t } = posicao(f, theta);
  const passo = DOIS_PI / f.raios.length;
  const di = (raio(f, i + 1) - raio(f, i - 1)) / (2 * passo), dj = (raio(f, j + 1) - raio(f, j - 1)) / (2 * passo);
  const r = raioNoAngulo(f, theta);
  return r > 0 ? (di * (1 - t) + dj * t) / r : 0;
}

/** Normal no quadro do corpo com a rampa k em θ e a inclinação dy (já com teto), como normalNoPonto. */
function normalCom(theta: number, k: number, dy: number): Vec3 {
  const c = Math.cos(theta), s = Math.sin(theta);
  return norm(v(c + k * s, -dy, s - k * c));
}

/** vn de giro dos dois corpos com a normal n: (ω_a × r_a − ω_b × r_b)·n. */
const vnGiro = (a: Corpo, b: Corpo, ponto: Vec3, n: Vec3): number =>
  dot(cross(omega(a), sub(ponto, a.p)), n) - dot(cross(omega(b), sub(ponto, b.p)), n);

/** a e b: os corpos do par com o estado de antes do passo (v já com a gravidade do tick). */
export function analisar(k: Amostra, ponto: Vec3, n: Vec3, jn: number, a: Corpo, b: Corpo): Registro {
  const A = k.ladoB ? a : b, P = k.ladoB ? b : a;
  const sinal = k.ladoB ? -1 : 1; // normal do contato = sinal × normal de A
  const rA = sub(ponto, A.p), rP = sub(ponto, P.p);
  const vnCentros = dot(sub(a.v, b.v), n);
  const giroA = dot(cross(omega(A), rA), n), giroP = dot(cross(omega(P), rP), n);
  // no sinal do contato: o giro de a entra com +, o de b com −
  const vnGiroAlvo = k.ladoB ? giroA : -giroA, vnGiroPen = k.ladoB ? -giroP : giroP;
  const { i, j, t } = posicao(k.fa, k.phi);
  const ri = raio(k.fa, i), rj = raio(k.fa, j);
  const r = raioNoAngulo(k.fa, k.phi);
  const passo = DOIS_PI / k.fa.raios.length;
  const kAlvo = r > 0 ? (rj - ri) / passo / r : 0;
  const no = t < 0.5 ? i : j;
  const antes = raio(k.fa, no) - raio(k.fa, no - 1), depois = raio(k.fa, no + 1) - raio(k.fa, no);
  const quina = antes * depois < 0 && Math.abs(antes) > TOLERANCIA_CIRCULAR && Math.abs(depois) > TOLERANCIA_CIRCULAR;
  const pp = posicao(k.f, k.theta);
  const viz = [-1, 0, 1, 2].map((d) => raio(k.f, pp.i + d));
  const penCircular = Math.max(...viz) - Math.min(...viz) <= TOLERANCIA_CIRCULAR;
  const rPen = raioNoAngulo(k.f, k.theta);
  const kPen = rPen > 0 ? (raio(k.f, pp.j) - raio(k.f, pp.i)) / passo / rPen : 0;
  const yA = k.q.y + A.spec.l;
  const sobe = raioNaAltura(A.spec, yA + DY_PERFIL, k.phi), desce = raioNaAltura(A.spec, yA - DY_PERFIL, k.phi);
  const dyBruto = (sobe - desce) / (2 * DY_PERFIL);
  const dy = Math.max(-TETO, Math.min(TETO, dyBruto));
  // referência 1: n sem a componente na tangente da borda de P (só vale se P é circular ali)
  const tP = cross(eixo(P), rP), lt = len(tP);
  const nPerp = lt > 1e-12 ? norm(sub(n, scale(tP, dot(n, tP) / (lt * lt)))) : n;
  // referência 2: a rampa do alvo por diferença central
  const nCentral = scale(rotate(A.q, normalCom(k.phi, rampaCentral(k.fa, k.phi), dy)), sinal);
  const nP = rotate(P.q, (({ x, y, z }) => v(x, y, z))(normalNoPonto(P.spec, (k.f.y0 + k.f.y1) / 2, k.theta)));
  const cosErro = Math.max(-1, Math.min(1, dot(n, scale(nP, -sinal))));
  return {
    jn, n, anguloVertical: (Math.acos(Math.max(-1, Math.min(1, n.y))) * 180) / Math.PI,
    vn0: vnCentros + vnGiroAlvo + vnGiroPen, vnCentros, vnGiroAlvo, vnGiroPen, kAlvo, kPen,
    setorVazio: ri === 0 || rj === 0, quina, especulativo: r - k.rho < 0, penCircular,
    dyBruto, dyTeto: Math.abs(dyBruto) > TETO, foraContorno: sobe === 0 || desce === 0,
    vnGiroPerpP: vnGiro(a, b, ponto, nPerp), vnGiroCentral: vnGiro(a, b, ponto, nCentral),
    erroNormalP: (Math.acos(cosErro) * 180) / Math.PI,
    faceDeP: len(sub(n, scale(rotate(A.q, (({ x, y, z }) => v(x, y, z))(normalNoPonto(A.spec, yA, k.phi))), sinal))) > 1e-9,
  };
}
