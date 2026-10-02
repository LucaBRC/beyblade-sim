// claude---(ar-geometrico)
// Arrasto do ar no giro do bey: disco liso girando no ar livre, regime laminar (Re = ω·r²/ν < 3·10⁵).
// Cochran: Cm = 3,87/√Re, torque nas duas faces M = Cm·½·ρ·ω²·r⁵ = 1,935·ρ·√ν·ω^1,5·r⁴.
// Fonte: https://www.academia.edu/20252202/Experimental_Research_Regarding_Viscous_Friction_on_Rotating_Disks
// (von Kármán dá 4,7 em vez de 3,87 no Cm). Disco liso é limite inferior: lâminas e borda aumentam o arrasto,
// o que fisica.arFormato (≥ 1) cobre. O sim só vê c = 1,935·ρ·√ν·r⁴·arFormato.
import type { FaixaContorno } from '../sim/bey-spec.ts';
import type { Fisica } from './tipos.ts';
import { resolver } from './carregar.ts';

/** Densidade do ar a 20 °C e 1 atm, kg/m³ (tabela padrão do ar: CRC Handbook; Engineering ToolBox, "Air properties"). */
export const RHO_AR = 1.204;
/** Viscosidade cinemática do ar a 20 °C e 1 atm, m²/s (mesma tabela). */
export const NU_AR = 1.516e-5;
const CM_COCHRAN = 1.935; // 3,87/2

export const CHAVE_AR_FORMATO = 'fisica.arFormato';

/** Multiplicador de formato: tuning se houver; sem tuning, a média geométrica da faixa (escala multiplicativa). */
export function arFormato(fisica: Fisica, tuning: Record<string, number>): number {
  const v = fisica.arFormato;
  if ('si' in v || tuning[CHAVE_AR_FORMATO] !== undefined) return resolver(v, CHAVE_AR_FORMATO, tuning);
  return resolver(v, CHAVE_AR_FORMATO, { ...tuning, [CHAVE_AR_FORMATO]: Math.sqrt(v.min * v.max) });
}

/** c do torque M = c·ω^1,5, a partir do maior raio do contorno e do multiplicador de formato. */
export function coeficienteDoAr(contorno: readonly FaixaContorno[], formato: number): number {
  const r = contorno.reduce((m, f) => f.raios.reduce((a, x) => Math.max(a, x), m), 0), r2 = r * r;
  return CM_COCHRAN * RHO_AR * Math.sqrt(NU_AR) * (r2 * r2) * formato;
}
