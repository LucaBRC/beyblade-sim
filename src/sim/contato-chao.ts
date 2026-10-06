// claude---(sim-contato)
// Contatos com o chão, no formato do laço único de impulsos (impulsos.ts):
//  - ponta × chão: onde o modelo da ponta toca, com o atrito da ponta e a restituição do bey;
//  - contorno × chão: roda, clear wheel ou track raspando no fundo ou batendo na parede, com os
//    coeficientes do estádio para o material do bey no ponto (Arena.contato).
// E o arrasto do ar no giro. A força normal sai do impulso (N = jn/dt); nunca é m·g.

import { len, scale, dot, sub, addScaled } from '../core/vec3.ts'; // claude---(f6-baixos)
import type { Chao } from './chao.ts';
import type { Corpo } from './corpo.ts';
import { omega, eixo } from './corpo.ts'; // claude---(f6-baixos)
import type { ContatoRoda } from './contato-roda-chao.ts';
import type { ContatoImpulso } from './impulsos.ts';
import type { ParContato } from './materiais.ts';
import { MODELOS } from './tips/index.ts';
import { pontaAtiva } from './ponta-ativa.ts'; // claude---(sistema-4d)

export function contatoDaPonta(c: Corpo, chao: Chao): ContatoImpulso | null {
  const p = pontaAtiva(c); // claude---(sistema-4d) a ponta da troca pelo giro; sem troca, c.spec.ponta
  const k = MODELOS[p.forma].contato(c, chao, p);
  if (!k) return null;
  return {
    a: c, b: null, ponto: k.ponto, tocado: k.tocado, normal: k.normal, profundidade: k.profundidade, // claude---(crista-normal) tocado (só saída)
    atrito: k.atrito ?? p.atrito, restituicao: c.spec.restituicao, raioGiro: k.raioGiro, // claude---(ray-striker) k.atrito: o anel da composta
    // claude---(tirar-ponta-solta) sem teto do eixo: o torque é μ·N·raioGiro
    contensou: { raio: k.raioContato, pressao: k.pressao }, // claude---(contensou)
    // claude---(correcao-chao) claude---(ray-striker) k.correcaoMaxima: o anel da composta, com teto menor que o do bey
    ...((k.correcaoMaxima ?? c.spec.correcaoChao) !== undefined ? { correcaoMaxima: (k.correcaoMaxima ?? c.spec.correcaoChao) as number } : {}),
  };
}

export function contatoDoContorno(c: Corpo, k: ContatoRoda, par: ParContato): ContatoImpulso {
  return {
    a: c, b: null, ponto: k.ponto, normal: k.normal, profundidade: k.profundidade,
    atrito: par.atrito, restituicao: par.restituicao, raioGiro: 0,
    ...(par.escoamento === undefined ? {} : { escoamento: par.escoamento }), // claude---(restituicao-velocidade)
    ...(par.macio ? { macio: par.macio } : {}), // claude---(f2b-ligar) borracha do contorno × estádio (ABS)
    ...(c.spec.correcaoChao !== undefined ? { correcaoMaxima: c.spec.correcaoChao } : {}), // claude---(correcao-chao)
  };
}

/** Arrasto do ar no giro, M = c·|ω|^1,5: L ← L·(1 − dt·c·√|ω|/I3), sem passar de zero. */ // claude---(ar-geometrico)
export function aplicarArrasto(c: Corpo, dt: number): void {
  const k = c.spec.ar.c;
  const w = len(omega(c));
  if (k === 0 || w === 0) return;
  const f = 1 - (dt * k * Math.sqrt(w)) / c.spec.I3; // M/(I3·ω) = c·√ω/I3; √ em vez de pow: determinismo
  if (c.spec.arSoNoEixo) { // claude---(f6-baixos) só a parte de L ao longo do eixo (o giro) decai; a transversal fica como está
    const u = eixo(c);
    const axial = dot(c.L, u);
    c.L = addScaled(sub(c.L, scale(u, axial)), u, axial * Math.max(0, f));
    return;
  }
  c.L = scale(c.L, Math.max(0, f));
}
