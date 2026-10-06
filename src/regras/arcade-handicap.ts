// claude---(balanceamento-diag)
// Alavanca 1 do balanceamento (toggle `arcade.status.handicapMassa` β, 0 = desligado = o jogo de hoje): o dano de giro do choque
// passa a depender da diferença de massa. Por quê (docs/agentes/nuvem/balanceamento-diag-resultado.md): com ATK = DEF = STA = 1 o
// dano extra é igual nos dois lados e o bey pesado (mais momento angular com o mesmo giro de lançamento) ainda vence o leve;
// o desvio vem da física (massa e I3), que esta camada não pode mudar. Então o leve apanha menos e o pesado mais:
//   f_i = 1 + β·(m_i − m_j)/(m_i + m_j), preso em [0,4; 1,6]; o dano que o bey i toma é multiplicado por f_i (f_i + f_j = 2).
// Só + − × ÷ (regra 7). Massas iguais: f = 1 (nada muda).
import type { Corpo } from '../sim/corpo.ts';
import type { RegrasArcade } from './arcade.ts';

/** O fator do dano que o corpo i toma do corpo j. 1 com β = 0 ou ausente. */
export function fatorMassa(r: RegrasArcade, i: Corpo, j: Corpo): number {
  const b = r.handicapMassa ?? 0;
  if (b === 0) return 1;
  const mi = i.spec.massa, mj = j.spec.massa, f = 1 + (b * (mi - mj)) / (mi + mj);
  return f < 0.4 ? 0.4 : f > 1.6 ? 1.6 : f;
}
