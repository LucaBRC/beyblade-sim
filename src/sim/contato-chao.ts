// claude---(sim-contato)
// Contatos com o chão, no formato do laço único de impulsos (impulsos.ts):
//  - ponta × chão: onde o modelo da ponta toca, com o atrito da ponta e a restituição do bey;
//  - contorno × chão: roda, clear wheel ou track raspando no fundo ou batendo na parede, com os
//    coeficientes do estádio para o material do bey no ponto (Arena.contato).
// E o arrasto do ar no giro. A força normal sai do impulso (N = jn/dt); nunca é m·g.

import { len, scale } from '../core/vec3.ts';
import type { Chao } from './chao.ts';
import type { Corpo } from './corpo.ts';
import { omega } from './corpo.ts';
import type { ContatoRoda } from './contato-roda-chao.ts';
import type { ContatoImpulso } from './impulsos.ts';
import type { ParContato } from './materiais.ts';
import { MODELOS } from './tips/index.ts';
import { raioGiroEfetivo, tetoGiro } from './ponta-solta.ts';

export function contatoDaPonta(c: Corpo, chao: Chao): ContatoImpulso | null {
  const k = MODELOS[c.spec.ponta.forma].contato(c, chao);
  if (!k) return null;
  return {
    a: c, b: null, ponto: k.ponto, normal: k.normal, profundidade: k.profundidade,
    atrito: c.spec.ponta.atrito, restituicao: c.spec.restituicao, raioGiro: raioGiroEfetivo(c.spec.ponta, k.raioGiro),
    contensou: { raio: k.raioContato, pressao: k.pressao, tetoGiro: tetoGiro(c.spec.ponta) }, // claude---(contensou)
  };
}

export function contatoDoContorno(c: Corpo, k: ContatoRoda, par: ParContato): ContatoImpulso {
  return {
    a: c, b: null, ponto: k.ponto, normal: k.normal, profundidade: k.profundidade,
    atrito: par.atrito, restituicao: par.restituicao, raioGiro: 0,
    ...(par.escoamento === undefined ? {} : { escoamento: par.escoamento }), // claude---(restituicao-velocidade)
  };
}

/** Arrasto do ar no giro: L ← L·(1 − dt·(k1 + k2·|ω|)/I3), sem passar de zero. */
export function aplicarArrasto(c: Corpo, dt: number): void {
  const { k1, k2 } = c.spec.ar;
  if (k1 === 0 && k2 === 0) return;
  const f = 1 - (dt * (k1 + k2 * len(omega(c)))) / c.spec.I3;
  c.L = scale(c.L, Math.max(0, f));
}
