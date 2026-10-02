// claude---(f2b-macio)
// Contato macio por material: a restrição normal vira mola-amortecedor resolvida por Euler implícito,
// o "soft step" do Box2D v3.1 (b2MakeSoft em src/solver.h; uso em b2SolveContact/b2SolveOverflowContacts,
// src/contact_solver.c; teto da frequência em src/world.c:768). Com ω = √(k/m_n) e ζ:
//   a1 = 2ζ + hω,  a2 = hω·a1,  a3 = 1/(1 + a2)
//   taxaBias = ω/a1,  escalaMassa = a2·a3,  escalaImpulso = a3
//   Δjn = m_n·escalaMassa·(alvo − vn) − escalaImpulso·jn,  alvo = taxaBias·δ (penetrando)
// É Euler implícito de m·ẍ = −k·x − c·ẋ (k = m·ω², c = 2mζω): equilíbrio exato em m·g/k, para qualquer h.
// A rigidez k vem do material: Hertz k = (4/3)·E*·√(R·δ) (secante; Johnson 1985, Contact Mechanics, §4.2),
// ou punção plana k = 2·a·E* (Sneddon 1965) para a ponta de borracha chata.
// Só + − × ÷ e Math.sqrt (regra 7). Não toca o solver: o ponto de ligação está no documento de design.

/** Os três números do soft step (b2Softness). */
export interface Macio {
  /** 1/s: alvo de velocidade = taxaBias·penetração */
  readonly taxaBias: number;
  /** multiplica a massa efetiva normal */
  readonly escalaMassa: number;
  /** fração do impulso acumulado que se desfaz a cada passada (o "esquecimento" da mola) */
  readonly escalaImpulso: number;
}

/** Contato rígido: com ele, impulsoNormalMacio é bit a bit o Gauss-Seidel atual. */
export const RIGIDO: Macio = Object.freeze({ taxaBias: 0, escalaMassa: 1, escalaImpulso: 0 });

/** teto de ω·h: Box2D limita contactHertz a 0,25/h (world.c:768), ou seja ωh ≤ 2π·0,25 = π/2 */
export const TETO_OMEGA_H = Math.PI / 2;

/** b2MakeSoft em ω (rad/s). ω = 0 é rígido sem bias, como hertz == 0 no Box2D. */
export function passoMacio(omega: number, zeta: number, h: number): Macio {
  if (omega === 0) return RIGIDO;
  const a1 = 2 * zeta + h * omega;
  const a2 = h * omega * a1;
  const a3 = 1 / (1 + a2);
  return { taxaBias: omega / a1, escalaMassa: a2 * a3, escalaImpulso: a3 };
}

/** b2MakeSoft com a frequência em Hz, como no Box2D. */
export const passoMacioHertz = (hertz: number, zeta: number, h: number): Macio => passoMacio(2 * Math.PI * hertz, zeta, h);

/** Impulso normal acumulado depois de uma passada. Com RIGIDO: max(0, jn + mn·(alvo − vn)), bit a bit. */
export function impulsoNormalMacio(jn: number, mn: number, vn: number, alvo: number, m: Macio): number {
  return Math.max(0, jn + mn * m.escalaMassa * (alvo - vn) - m.escalaImpulso * jn);
}

/** Alvo de velocidade de um ponto macio que penetra δ > 0 (a força da mola), com teto em m/s. */
export const alvoMacio = (profundidade: number, m: Macio, teto: number): number => Math.min(teto, m.taxaBias * profundidade);

/**
 * Forma CFM do mesmo passo, para a solução em bloco (bloco.ts): somar γ na diagonal de K do ponto e
 * resolver (K + Γ)·x = −c com c = vn − K·x0 − alvo. γ = (escalaImpulso/escalaMassa)/m_n = 1/(m_n·a2).
 */
export const cfmMacio = (m: Macio, mn: number): number => m.escalaImpulso / (m.escalaMassa * mn);

// ---------- rigidez de contato por material ----------

/** Módulo elástico (Pa) e Poisson de um material. */
export interface Elastico {
  readonly E: number;
  readonly nu: number;
}

/** E* = 1 / ((1 − ν₁²)/E₁ + (1 − ν₂²)/E₂) (Johnson 1985, eq. 4.22). */
export const moduloEfetivo = (a: Elastico, b: Elastico): number =>
  1 / ((1 - a.nu * a.nu) / a.E + (1 - b.nu * b.nu) / b.E);

/** Raio efetivo 1/R = 1/R₁ + 1/R₂; sem o segundo, plano. */
export const raioEfetivo = (r1: number, r2?: number): number => (r2 === undefined ? r1 : (r1 * r2) / (r1 + r2));

/** Rigidez secante de Hertz em δ: F(δ) = k·δ = (4/3)·E*·√R·δ^(3/2). N/m. */
export const rigidezHertz = (Ee: number, R: number, delta: number): number => (4 / 3) * Ee * Math.sqrt(R * delta);

/** Punção plana circular de raio a: F = 2·a·E*·δ (Sneddon 1965). N/m. */
export const rigidezPuncao = (Ee: number, a: number): number => 2 * a * Ee;

/** iterações da bisseção em √δ (o intervalo cai a 2^−80 do inicial: abaixo do arredondamento) */
const ITERACOES_IMPACTO = 80;

/**
 * Penetração máxima de Hertz num choque de massa efetiva m a v (Johnson 1985, §11.4):
 * δ^(5/2) = 15·m·v²/(16·E*·√R). Bisseção em s = √δ (s⁵ é monótona), só com + − × ÷ e sqrt.
 * Para a montagem do mundo (uma vez por par), não para o caminho quente.
 */
export function penetracaoImpacto(m: number, v: number, Ee: number, R: number): number {
  const alvo = (15 * m * v * v) / (16 * Ee * Math.sqrt(R));
  let lo = 0, hi = alvo > 1 ? alvo : 1;
  for (let i = 0; i < ITERACOES_IMPACTO; i++) {
    const s = 0.5 * (lo + hi);
    if (s * s * s * s * s > alvo) hi = s;
    else lo = s;
  }
  const s = 0.5 * (lo + hi);
  return s * s;
}

/**
 * Mola linear com a mesma penetração máxima de Hertz no choque de referência: ½mv² = ½kδ² = (2/5)·F·δ,
 * logo k = (4/5)·kHertz(δ) = (16/15)·E*·√(R·δ). N/m.
 */
export function rigidezImpacto(m: number, v: number, Ee: number, R: number): number {
  return (16 / 15) * Ee * Math.sqrt(R * penetracaoImpacto(m, v, Ee, R));
}

/** O par é macio no passo h, com a massa de referência? (acima do teto, a mola é rígida demais para h) */
export const ehMacio = (k: number, mRef: number, h: number): boolean => Math.sqrt(k / mRef) * h < TETO_OMEGA_H;

/**
 * Soft step de um contato no tick: sem rigidez (par rígido por dado), RIGIDO. Com rigidez,
 * ω = √(k/m_n), grampeado no teto π/(2h) (m_n pequeno, braço longo) como o Box2D faz.
 */
export function macioDoContato(rigidez: number | undefined, zeta: number, mn: number, h: number): Macio {
  if (rigidez === undefined) return RIGIDO;
  const w = Math.sqrt(rigidez / mn), teto = TETO_OMEGA_H / h;
  return passoMacio(w < teto ? w : teto, zeta, h);
}
