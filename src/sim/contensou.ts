// claude---(contensou)
// Atrito acoplado deslizar + girar (efeito Contensou): quando o contato gira muito mais rápido do que
// desliza, o atrito de translação cai, e vice-versa. Fonte: Leine & Glocker 2003, "A set-valued force law
// for spatial Coulomb–Contensou friction", Eur. J. Mech. A, eq. 2.13–2.14 e 3.17–3.18.
// u = |v| / (|ω|·a). Limites: F ≤ μ·N·F̂(u) e M ≤ μ·N·a·M̂(u).
// As séries saem da expansão de Φ(c) = ∫p·|ρ − c| (c = centro instantâneo de rotação): F̂ = Φ', M̂ = Φ − uΦ'.
// Uniforme (flat, RF, LF): série nos dois ramos. Hertz (bola, afiada): fechada para u ≤ 1, série em 1/u acima.
// Só + − × ÷ no caminho quente (IEEE exato: Node e navegador dão o mesmo). Erro ≤ 0,2% em u = 1 (pior ponto).

export type Pressao = 'uniforme' | 'hertz';

export interface FatoresContensou {
  /** F̂: fração de μ·N disponível para o atrito de translação */
  readonly forca: number;
  /** M̂: o torque máximo de giro é μ·N·a·M̂ */
  readonly giro: number;
}

/** M̂ só girando (u = 0): o raio de giro do contato é GIRO_PURO·a. */
export const GIRO_PURO: Readonly<Record<Pressao, number>> = { uniforme: 2 / 3, hertz: (3 * Math.PI) / 16 };

/** termos das séries; com 12, o resto em u = 1 fica em 0,2% (é onde a série converge mais devagar) */
const TERMOS = 12;
/** abaixo disso (m/s), v e ω·a são zero: Coulomb puro */
const PARADO = 1e-9;

// a_k = C(1/2, k); m_k = momento <r^2k> da pressão normalizada (uniforme: 1/(k+1); Hertz: m_{k−1}·k/(k+3/2))
function coeficientes(pressao: Pressao) {
  const cf: number[] = [], cm: number[] = [], cd: number[] = [];
  let ak = 1, mk = 1;
  for (let k = 1; k <= TERMOS; k++) {
    ak = (ak * (1.5 - k)) / k;
    mk = pressao === 'uniforme' ? 1 / (k + 1) : (mk * k) / (k + 1.5);
    const a2 = ak * ak;
    cf.push((2 * k - 1) * a2 * mk); // F̂ (u > 1): 1 − Σ cf·u^−2k; uniforme (u ≤ 1): u − Σ cf·u^(2k+1)
    cm.push(2 * k * a2 * mk); //        M̂ (u > 1): Σ cm·u^(1−2k)
    cd.push((2 * a2 * (1 - 2 * k)) / (3 - 2 * k)); // M̂ uniforme (u ≤ 1): 2/3 + Σ cd·u^2k
  }
  return { cf, cm, cd };
}
const SERIES: Readonly<Record<Pressao, ReturnType<typeof coeficientes>>> = {
  uniforme: coeficientes('uniforme'),
  hertz: coeficientes('hertz'),
};
const H_F = (3 * Math.PI) / 32;
const H_M = (3 * Math.PI) / 128;

/** Σ c[k]·x^k (Horner). */
function horner(c: readonly number[], x: number): number {
  let s = 0;
  for (let k = c.length - 1; k >= 0; k--) s = s * x + (c[k] as number);
  return s;
}

/**
 * F̂ e M̂ com o deslizamento |v| (m/s) e ωa = |ω_n|·a (m/s) do contato.
 * ωa = 0 com v > 0 (a = 0 ou sem giro) dá exatamente F̂ = 1 e M̂ = 0; os dois parados, Coulomb puro.
 */
export function fatoresContensou(pressao: Pressao, v: number, wa: number): FatoresContensou {
  if (v <= PARADO && wa <= PARADO) return { forca: 1, giro: GIRO_PURO[pressao] };
  const s = SERIES[pressao];
  if (v > wa) {
    const w = wa / v, w2 = w * w; // w = 1/u, em [0, 1)
    return { forca: 1 - w2 * horner(s.cf, w2), giro: w * horner(s.cm, w2) };
  }
  const u = v / wa, u2 = u * u;
  if (pressao === 'hertz') return { forca: H_F * u * (4 - u2), giro: H_M * (3 * u2 * u2 - 8 * u2 + 8) };
  return { forca: u * (1 - u2 * horner(s.cf, u2)), giro: 2 / 3 + u2 * horner(s.cd, u2) };
}
