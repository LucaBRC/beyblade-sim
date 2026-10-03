// claude---(contato-duracao)
// Força normal do contato com duração (bey × bey nos subpassos, subpassos-beys.ts): Hertz com amortecimento por
// histerese, o modelo contínuo de Hunt & Crossley (J. Appl. Mech. 42, 1975) com o fator de Flores, Machado, Silva e
// Martins (Multibody Syst. Dyn. 25, 2011), que vale também para e baixo:
//   F = K·δ^(3/2)·(1 + χ·δ̇),  K = (4/3)·E*·√R* (Johnson 1985, §4.2),  χ = 8(1 − e)/(5·e·δ̇⁻)
// δ̇⁻ é a velocidade normal do começo do impacto. Sem memória por ponto (os pontos se redetectam a cada subpasso), ela
// sai da energia: na compressão elástica ½·m·δ̇⁻² = ½·m·δ̇² + (2/5)·K·δ^(5/2), exata enquanto comprime, aproximada no
// rebote. O amortecimento é zero em δ = 0: um dente que só raspa (δ pequeno, passagem curta) entrega pouco impulso,
// que é o efeito procurado; o Kelvin–Voigt linear puxaria no fim (Hunt & Crossley mostram que é insustentável).
// Integração: Euler implícito linearizado em (δ, δ̇) no subpasso h, estável para qualquer h:
//   F(fim) ≈ K·δ^(3/2) + C·δ̇(fim),  C = h·∂F/∂δ + ∂F/∂δ̇,  δ̇ = −vn (vn > 0 separa, convenção do laço)
// Só + − × ÷ e Math.sqrt (regra 7).

export interface Mola {
  /** K·δ^(3/2), N: a parte elástica no começo do subpasso */
  readonly elastica: number;
  /** N·s/m: o C da linearização implícita (≥ 0) */
  readonly c: number;
}

/** e(v) do par: acima do escoamento cai com (vY/v)^(1/4), como no laço rígido (preparar.ts; Johnson 1985, §11.4). */
export function restituicaoNa(e: number, escoamento: number | undefined, v: number): number {
  return escoamento !== undefined && v > escoamento ? e * Math.sqrt(Math.sqrt(escoamento / v)) : e;
}

/**
 * A mola do ponto no subpasso. δ (m, > 0 penetrando), vn (m/s), mn (massa efetiva normal, kg), K (N/m^1,5),
 * e e escoamento do par, h (s). δ ≤ 0: sem força.
 */
export function molaHunt(delta: number, vn: number, mn: number, K: number, e: number, escoamento: number | undefined, h: number): Mola {
  if (!(delta > 0)) return { elastica: 0, c: 0 };
  const raiz = Math.sqrt(delta), d15 = delta * raiz;
  const dp = -vn;
  const v0 = Math.sqrt(dp * dp + (0.8 * K * delta * d15) / mn);
  const er = restituicaoNa(e, escoamento, v0);
  const chi = er > 0 && v0 > 0 ? (8 * (1 - er)) / (5 * er * v0) : 0;
  const kt = 1.5 * K * raiz * Math.max(0, 1 + chi * dp);
  return { elastica: K * d15, c: h * kt + K * d15 * chi };
}

/**
 * Impulso normal acumulado do ponto depois de uma passada (Gauss–Seidel), N·s ≥ 0: j = h·F(fim), com
 * vn(fim) = vn + (j − jAntes)/mn. vn já inclui o jAntes (o impulso das passadas anteriores no mesmo subpasso).
 */
export function impulsoHunt(m: Mola, jAntes: number, vn: number, mn: number, h: number): number {
  if (m.elastica === 0 && m.c === 0) return 0;
  const vn0 = vn - jAntes / mn;
  const j = (h * (m.elastica - m.c * vn0)) / (1 + (h * m.c) / mn);
  return j > 0 ? j : 0;
}

/** K de Hertz, N/m^1,5: (4/3)·E*·√R*. */
export const rigidezHertz32 = (moduloEfetivo: number, raio: number): number => (4 / 3) * moduloEfetivo * Math.sqrt(raio);
