// claude---(fatos-contato)
// Comando 'impulso' (o especial do jogo): empurrão no centro de massa que custa uma fração do giro.
// Aplicado no começo do tick marcado, na ordem da fila, antes da gravidade e dos contatos: determinístico.

import { add, scale } from '../core/vec3.ts';
import type { ComandoImpulso } from './comandos.ts';
import type { Corpo } from './corpo.ts';

/** Recusa o comando malformado na hora de enfileirar, não no meio de uma simulação. */
export function validarImpulso(c: ComandoImpulso): void {
  if (!Number.isFinite(c.custoGiro) || c.custoGiro < 0 || c.custoGiro > 1) throw new Error(`custoGiro ${c.custoGiro} fora de [0, 1]`);
  const { x, y, z } = c.impulso;
  if (![x, y, z].every(Number.isFinite)) throw new Error('impulso com componente que não é número finito');
}

/** Δv = J/m (sem torque: o centro de massa não gira por isso) e L ← L·(1 − custoGiro). Corpo não ativo: ignora. */
export function aplicarImpulsoDoComando(c: Corpo, cmd: ComandoImpulso): void {
  if (!c.ativo) return;
  c.v = add(c.v, scale(cmd.impulso, 1 / c.spec.massa));
  c.L = scale(c.L, 1 - cmd.custoGiro);
}
