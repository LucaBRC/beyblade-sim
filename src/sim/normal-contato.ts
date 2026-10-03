// claude---(coice-falso)
// Normal do contato bey × bey, decidida pelo PAR (vértice × face). A amostra é de P (penetrante) e cai numa faixa de
// A (alvo). Cada lado é face (perfil dos dois lados do ponto) ou quina (o perfil acaba ali: topo, fundo, setor vazio);
// contorno.ts classifica. Os dois lados concordam, então trocar a ordem dos corpos só troca o sinal:
//  - face de A (contra face ou quina de P): a normal de A, como sempre;
//  - quina de A contra face de P: a normal da face de P, invertida (a regra clássica vértice × face; o upper de
//    uma rampa embaixo contra a base de um disco);
//  - quina × quina: a de A com ∂r/∂y = 0 (a face vertical da faixa).
// A normal de P só vale se não vira a profundidade do avesso: ela tem de ter componente na radial de A no ponto
// (n·ρ̂_A > 0), senão a profundidade (r − ρ)·(n·ρ̂_A) trocaria de sinal e uma folga iria ao solver como penetração
// (lobo grande de P, normal quase tangente). Aí fica a de A.
// Sem isso, a quina de A dava uma rampa de 60° pelo raio 0 de fora do contorno, e o choque levantava os beys.

import { rotate, conj } from '../core/quat.ts';
import type { FaixaContorno } from './bey-spec.ts';
import type { Corpo } from './corpo.ts';
import { normalNaFace, normalNoPonto } from './contorno.ts';

export interface Normal3 { readonly x: number; readonly y: number; readonly z: number }

/**
 * Normal para fora de A no ponto, no quadro de A. yA, φ, (qx, qz): o ponto no quadro de A (altura acima do fundo
 * da ponta, ângulo e o vetor horizontal desde o eixo); f, θ: a faixa e o ângulo da amostra de P.
 */
export function normalDoContato(A: Corpo, P: Corpo, yA: number, phi: number, qx: number, qz: number, f: FaixaContorno, theta: number): Normal3 {
  const faceA = normalNaFace(A.spec, yA, phi);
  if (faceA) return faceA;
  const faceP = normalNaFace(P.spec, (f.y0 + f.y1) / 2, theta);
  if (!faceP) return normalNoPonto(A.spec, yA, phi); // quina × quina
  const n = rotate(conj(A.q), rotate(P.q, { x: faceP.x, y: faceP.y, z: faceP.z }));
  if (-(n.x * qx + n.z * qz) <= 0) return normalNoPonto(A.spec, yA, phi); // contra a radial de A
  return { x: -n.x, y: -n.y, z: -n.z };
}
