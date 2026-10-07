// claude---(atributos-v4)
// T3, o tombo protegido (spec rascunhos/relatorios/balanceamento-v4.md §3.3): "empurra mais, mas não tomba". O Δv do choque (o empurrão, o ring-out)
// fica físico (β_r = 0); o ΔL horizontal (a inclinação que faz a ponta gastar o giro) é amortecido no leve (β_I, pelo |L|) e em quem tem DEF alta (kD).
// Age dentro do `equilibrar` (arcade-equilibrio.ts): g = min(fatorEquilibrio(β_I, |L_i|, |L_j|) · fatorDefesa(kD, D_i), gMax). Só + − × ÷ (regra 7).
// claude---(atributos-v4) o gMax (Crivo, 2ª rodada da janela 2): o produto chegava a 1,6 × 1,4 = 2,24 nos pares extremos; 2,24 = sem teto.

export interface ParamsTomboV4 {
  /** β_I: o peso do |L| na inclinação (o `inclinacao` do equilíbrio do v3, mesma conta) */
  readonly inclinacao: number;
  /** kD: quanto a DEF (o multiplicador do corpo, 1 = neutro) tira da inclinação */
  readonly kD: number;
  /** o teto do g aplicado (1–2,24; 2,24 = sem teto). Ausente = sem teto */
  readonly gMax?: number;
}

/** claude---(atributos-v4) β_I 1 pela regra do β_I (docs/medidas/b-final/REGRA-BETA.md: com 2, o g batia no teto em 15,5% do elenco; com 1, 4,0%,
 * confirmado); kD 0,5 (o 1º da varredura da spec); gMax 1,5 (a guarda dos extremos) */
export const PADRAO_TOMBO_V4: ParamsTomboV4 = { inclinacao: 1, kD: 0.5, gMax: 1.5 };

const MIN = 0.6, MAX = 1.4;
/** clamp(1 − kD·(D − 1), 0,6, 1,4); 1 exato com kD = 0 (o ΔL fica bit a bit) */
export function fatorDefesa(kD: number, def: number): number {
  if (kD === 0) return 1;
  const g = 1 - kD * (def - 1);
  return g < MIN ? MIN : g > MAX ? MAX : g;
}

/** os números do tombo no hash, marcados com −25 (dentro do bloco do −23 do v4) */
export const numerosTomboV4 = (t: ParamsTomboV4): number[] => (t.gMax === undefined ? [-25, t.inclinacao, t.kD] : [-25, t.inclinacao, t.kD, t.gMax]);

/** claude---(atributos-v4) o g preso no gMax (sem gMax, o g cru) */
export const gPreso = (g: number, gMax: number | undefined): number => (gMax !== undefined && g > gMax ? gMax : g);
