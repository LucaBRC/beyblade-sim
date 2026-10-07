// claude---(batalha-ativa)
// Status por golpe (arcade-ativo-resultado.md §3): só o `impulso` da Investida (ATK) e a `preparação` (SPD) escalam, e a força do Inclinar (SPD).
// Tempo e alcance, nunca dano extra: a curva M do dano já comprime o ATK. Escala `1 + k·(atributo − 1)`, atributo preso em 0,7–1,5, k ≤ 0,25.
// Com `investida.statusGolpe` desligado (o padrão) tudo vale 1, e o golpe sai igual para todo bey. O SPD hoje é sempre 1 (claude---(opcoes-j) o
// `arcade.status.modelo`, que o fazia variar, saiu; o v3 o deixa neutro); o ATK vem de `arcade.corpos` (a batalha ao vivo). Só + − × ÷ (determinismo).
import type { CorpoFoto, ParamsControles } from './controles-tipos.ts';

const prende = (x: number): number => Math.min(1.5, Math.max(0.7, x));
const ligado = (p: ParamsControles['investida']): boolean => p.statusGolpe >= 0.5;

/** `1 + k·(ATK − 1)`: o fator do impulso da Investida deste corpo (1 com o toggle desligado). */
export function escalaDoImpulso(c: CorpoFoto, p: ParamsControles['investida']): number {
  return ligado(p) ? 1 + p.statusK * (prende(c.atk ?? 1) - 1) : 1;
}

/** `1 + k·(SPD − 1)`: o fator da força do Inclinar (1 com o toggle desligado). */
export function escalaDaOrbita(c: CorpoFoto, p: ParamsControles['investida']): number {
  return ligado(p) ? 1 + p.statusK * (prende(c.spd ?? 1) - 1) : 1;
}

/** A preparação (s) deste corpo: `preparacaoS` menos até `statusPrepS` com SPD 1,5 (mais com SPD 0,7); nunca abaixo de 0,02 s. */
export function preparacaoDe(c: CorpoFoto, p: ParamsControles['investida']): number {
  if (!ligado(p)) return p.preparacaoS;
  return Math.max(0.02, p.preparacaoS - p.statusPrepS * ((prende(c.spd ?? 1) - 1) / 0.5));
}
