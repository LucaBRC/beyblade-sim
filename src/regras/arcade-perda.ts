// claude---(a1-colunas)
// O fator da perda passiva de giro por corpo (saiu de arcade.ts pelo limite de 200 linhas).
import type { RegrasArcade } from './arcade.ts';

/** claude---(arcade-regras) Fator da perda passiva (ar + ponta) do corpo i: 1/(hp·STA). 1 sem as regras. O content usa no ar
 * (compilar-arcade.ts, comArcade) e o sim na ponta (arcade-contatos.ts, ganchosDeGiro): os dois do mesmo número. */
export const perdaPassiva = (r: RegrasArcade, i: number): number => {
  const c = r.corpos?.[i];
  const comPas = (r.atributosV3 || r.statusModelo === 1 || r.statusModelo === 2) && c?.pas !== undefined; // claude---(atributos-v3) pas normalizado no content
  // claude---(arcade-status) pas: o fator do modelo, no lugar de 1/STA; sem ele a conta é a de antes, bit a bit
  return comPas ? (c.pas as number) / (r.hp ?? 1) : 1 / ((r.hp ?? 1) * (c?.sta ?? 1));
};
