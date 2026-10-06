// claude---(sim-pontas)
// Ponta esférica de raio R com o fundo no fundo da ponta: bola (WB, B) e afiada (S, ES) com R pequeno.
// O chão é tratado como plano local no centro da esfera.
// claude---(wd-crista) com `ponta.contatoExato` (toggle fisica.contatoBolaExato) o plano passa pelo ponto de contato, não pelo ponto sob o centro.

import { v, add, sub, scale } from '../../core/vec3.ts';
import { rotate } from '../../core/quat.ts';
import type { TipModel } from './tipo.ts';
import { GIRO_PURO } from '../contensou.ts';
import { contatoBolaExato } from './bola-exata.ts'; // claude---(wd-crista)
import { contatoComposto } from './composta.ts'; // claude---(ray-striker)
import type { ContatoPonta } from './tipo.ts'; // claude---(ray-striker)
import type { PontaSpec } from '../bey-spec.ts'; // claude---(ray-striker)
import type { Chao } from '../chao.ts'; // claude---(ray-striker)
import type { Corpo } from '../corpo.ts'; // claude---(ray-striker)

/** claude---(ray-striker) o contato da esfera (o ápice); com `ponta.anel` (composta da CS) vale o mais fundo entre ele e o anel (tips/composta.ts) */
function contatoEsfera(c: Corpo, chao: Chao, ponta: PontaSpec): ContatoPonta | null {
  const { raio: R, raioGiro } = ponta;
  const centro = add(c.p, rotate(c.q, v(0, -c.spec.l + R, 0)));
  // claude---(wd-crista) contato exato: normal e penetração do ponto do relevo mais próximo da esfera
  const exato = ponta.contatoExato ? contatoBolaExato(chao, centro, R) : undefined;
  if (exato === null) return null;
  const n = exato ? exato.normal : chao.normal(centro.x, centro.z);
  const profundidade = exato ? exato.profundidade : R - (centro.y - chao.altura(centro.x, centro.z)) * n.y;
  if (profundidade <= 0) return null;
  // claude---(contensou) pressão de Hertz; a sai do raioGiro do dado (não do raio de Hertz, ~0,07 mm)
  return { ponto: sub(centro, scale(n, R)), normal: n, profundidade, raioGiro, raioContato: raioGiro / GIRO_PURO.hertz, pressao: 'hertz' };
}

export const bola: TipModel = {
  contato(c, chao, ponta = c.spec.ponta) { // claude---(sistema-4d) a ponta ativa
    const apice = contatoEsfera(c, chao, ponta);
    return ponta.anel === undefined ? apice : contatoComposto(apice, c, chao, ponta.anel); // claude---(ray-striker) sem anel: a conta de sempre
  },
};
