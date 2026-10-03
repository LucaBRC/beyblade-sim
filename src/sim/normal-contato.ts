// claude---(coice-falso)
// Normal do contato bey × bey (vértice × face). A amostra é de P (penetrante) e cai numa faixa de A (alvo):
//  - A com perfil a ±DY_PERFIL dos dois lados (face de A): a normal de A, como sempre (normalNoPonto);
//  - A sem perfil num sentido do eixo (quina de A: topo, fundo ou setor vazio) e P com perfil nesse mesmo
//    sentido (P passa da quina de A): o contato é a quina de A contra a face de P, e a normal é a da face de
//    P, invertida (a regra clássica vértice × face; o upper de uma rampa embaixo contra a base de um disco);
//  - quina × quina (P também acaba ali): horizontal, a face vertical da faixa de A (decisão do coordenador).
// A face de P é medida para o lado em que ela passa da quina de A (diferença de um lado só se P acaba do outro).
// Sem isso, a quina de A dava uma rampa de 60° pelo raio 0 de fora do contorno, e o choque levantava os beys.

import { rotate, conj } from '../core/quat.ts';
import type { FaixaContorno } from './bey-spec.ts';
import type { Corpo } from './corpo.ts';
import { eixo } from './corpo.ts';
import { DY_PERFIL, normalNoPonto, temPerfil } from './contorno.ts';

export interface Normal3 { readonly x: number; readonly y: number; readonly z: number }

/**
 * Normal para fora de A no ponto, no quadro de A. yA, φ: o ponto no quadro de A (altura acima do fundo da
 * ponta); f, θ: a faixa e o ângulo da amostra de P.
 */
export function normalDoContato(A: Corpo, P: Corpo, yA: number, phi: number, f: FaixaContorno, theta: number): Normal3 {
  const cima = temPerfil(A.spec, yA + DY_PERFIL, phi), baixo = temPerfil(A.spec, yA - DY_PERFIL, phi);
  if (cima && baixo) return normalNoPonto(A.spec, yA, phi);
  const uA = eixo(A), uP = eixo(P);
  const mesmo = uA.x * uP.x + uA.y * uP.y + uA.z * uP.z >= 0; // o "para cima" de A é o de P?
  const yP = (f.y0 + f.y1) / 2;
  const dyP = mesmo ? DY_PERFIL : -DY_PERFIL;
  // o sentido, no eixo de P, em que a face de P passa da quina de A (0: P também acaba ali, quina × quina)
  let sentidoP = 0;
  if (!cima && temPerfil(P.spec, yP + dyP, theta)) sentidoP = mesmo ? 1 : -1;
  else if (!baixo && temPerfil(P.spec, yP - dyP, theta)) sentidoP = mesmo ? -1 : 1;
  if (sentidoP === 0) return normalNoPonto(A.spec, yA, phi); // horizontal (a face vertical da faixa de A)
  const nP = normalNoPonto(P.spec, yP, theta, sentidoP);
  const n = rotate(conj(A.q), rotate(P.q, { x: nP.x, y: nP.y, z: nP.z }));
  return { x: -n.x, y: -n.y, z: -n.z };
}
