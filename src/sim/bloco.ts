// claude---(manifold)
// Solução em bloco da parte normal de um grupo de 2 ou 3 pontos do mesmo par (Box2D v2.4,
// b2ContactSolver::SolveVelocityConstraints, o "block solver" do manifold de 2 pontos). Pontos vizinhos com
// normais quase paralelas são restrições quase redundantes: o Gauss-Seidel do laço converge devagar (fator
// ~(K12/K11)² por passada) e, com 4 passadas, o choque contra uma parede reta sai com quique a mais. Aqui o
// LCP do grupo se resolve de uma vez: x ≥ 0, w = vn + K(x − x0) − alvo ≥ 0, x·w = 0, enumerando os
// conjuntos ativos do maior para o menor (ordem fixa de bits). As passadas depois só corrigem o atrito e o
// acoplamento com os outros contatos. Usa do Preparado só k, rA, rB e alvo; escreve jn.

import { dot, cross, scale, sub } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { Corpo } from './corpo.ts';
import { aplicarImpulso, inversaInercia, velocidadeNoPonto } from './corpo.ts';
import type { Preparado } from './impulsos.ts';
import { RIGIDO, cfmMacio } from './macio.ts'; // claude---(f2b-ligar)

/** determinante relativo abaixo disso: o subconjunto é singular demais (pontos redundantes), pula */
const SINGULAR = 1e-9;
/** folga de arredondamento na checagem de w ≥ 0, m/s */
const FOLGA_W = 1e-12;

/** Efeito na velocidade normal do ponto i de um impulso unitário na normal do ponto j (como massaEfetiva). */
function acoplamento(pi: Preparado, pj: Preparado): number {
  const { a, b } = pi.k;
  const ni = pi.k.normal, nj = pj.k.normal;
  const lado = (c: Corpo, ri: Vec3, rj: Vec3): number => dot(ni, scale(nj, 1 / c.spec.massa)) + dot(ni, cross(inversaInercia(c, cross(rj, nj)), ri));
  return lado(a, pi.rA, pj.rA) + (b ? lado(b, pi.rB, pj.rB) : 0);
}

function vn(p: Preparado): number {
  const va = velocidadeNoPonto(p.k.a, p.rA);
  return dot(p.k.b ? sub(va, velocidadeNoPonto(p.k.b, p.rB)) : va, p.k.normal);
}

/** Contadores de diagnóstico do bloco (fora do hash; Mundo.diagnostico). */
export interface DiagnosticoBloco {
  /** grupos resolvidos em bloco */
  grupos: number;
  /** subconjuntos pulados por serem singulares ou quase (pontos redundantes) */
  singulares: number;
  /** grupos em que nenhum subconjunto serviu: ficam com o Gauss-Seidel do laço */
  semSolucao: number;
  /** maior resíduo do LCP do grupo no fim do laço, m/s (residuo) */
  residuoMaximo: number;
}

export const novoDiagnostico = (): DiagnosticoBloco => ({ grupos: 0, singulares: 0, semSolucao: 0, residuoMaximo: 0 });

/** Resolve M·y = r (n ≤ 3) por eliminação de Gauss sem pivô (M é simétrica positiva); null se singular. */
function resolverSistema(M: number[][], r: number[]): number[] | null {
  const n = r.length;
  const A = M.map((l, i) => [...l, r[i] as number]);
  let diag = 1;
  for (let i = 0; i < n; i++) diag *= (A[i] as number[])[i] as number;
  let det = 1;
  for (let i = 0; i < n; i++) {
    const li = A[i] as number[];
    const piv = li[i] as number;
    if (!(piv > 0)) return null;
    det *= piv;
    for (let k = i + 1; k < n; k++) {
      const lk = A[k] as number[];
      const f = (lk[i] as number) / piv;
      for (let c = i; c <= n; c++) lk[c] = (lk[c] as number) - f * (li[c] as number);
    }
  }
  if (!(det > SINGULAR * diag)) return null;
  const y = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    const li = A[i] as number[];
    let s = li[n] as number;
    for (let c = i + 1; c < n; c++) s -= (li[c] as number) * (y[c] as number);
    y[i] = s / (li[i] as number);
  }
  return y;
}

/**
 * Resolve a parte normal do grupo `ps` (mesmo par de corpos) e aplica a diferença. false: nenhum conjunto
 * serviu, e nada foi aplicado (o grupo fica com as passadas do laço).
 */
export function resolverBloco(todos: readonly Preparado[], diag: DiagnosticoBloco = novoDiagnostico()): boolean {
  diag.grupos++;
  // claude---(f2b-ligar) o macio especulativo (solto) não segura: fica fora do LCP. O macio penetrando soma
  // γ = cfmMacio na diagonal (no sistema e na checagem w ≥ 0): (K + Γ)·x = −c é o ponto fixo das passadas macias
  const ps = todos.filter((p) => !p.solto);
  const n = ps.length;
  const K = ps.map((pi, i) => ps.map((pj, j) => (i === j && pi.mac !== RIGIDO ? acoplamento(pi, pj) + cfmMacio(pi.mac, pi.mn) : acoplamento(pi, pj))));
  const x0 = ps.map((p) => p.jn);
  // w = c + K·x, com c = vn − K·x0 − alvo
  const c = ps.map((p, i) => vn(p) - (K[i] as number[]).reduce((s, kij, j) => s + kij * (x0[j] as number), 0) - p.alvo);
  for (let mascara = (1 << n) - 1; mascara >= 0; mascara--) {
    const S = ps.map((_, i) => i).filter((i) => mascara & (1 << i));
    const y = S.length ? resolverSistema(S.map((i) => S.map((j) => (K[i] as number[])[j] as number)), S.map((i) => -(c[i] as number))) : [];
    if (!y) diag.singulares++;
    if (!y || y.some((yi) => !(yi >= 0))) continue;
    const x = new Array<number>(n).fill(0);
    S.forEach((i, k) => { x[i] = y[k] as number; });
    const valido = ps.every((_, i) => S.includes(i) || (c[i] as number) + (K[i] as number[]).reduce((s, kij, j) => s + kij * (x[j] as number), 0) >= -FOLGA_W);
    if (!valido) continue;
    ps.forEach((p, i) => {
      const d = (x[i] as number) - (x0[i] as number);
      aplicarImpulso(p.k.a, p.rA, scale(p.k.normal, d));
      if (p.k.b) aplicarImpulso(p.k.b, p.rB, scale(p.k.normal, -d));
      p.jn = x[i] as number;
    });
    return true;
  }
  diag.semSolucao++;
  return false;
}

/**
 * Resíduo do LCP do grupo com as velocidades de agora, m/s: nos pontos com impulso, |w| (w = vn − alvo); nos
 * sem impulso, o quanto w < 0. Zero = a normal do grupo cumpre o LCP; o atrito das passadas mexe em vn depois.
 */
export function residuo(ps: readonly Preparado[]): number {
  let r = 0;
  for (const p of ps) {
    if (p.solto) continue; // claude---(f2b-ligar)
    const w = vn(p) - p.alvo + (p.mac !== RIGIDO ? cfmMacio(p.mac, p.mn) * p.jn : 0); // claude---(f2b-ligar) o γ·x do macio
    r = Math.max(r, p.jn > 0 ? Math.abs(w) : -w);
  }
  return r;
}
