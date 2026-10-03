// claude---(coice-falso)
// Normal do contato bey × bey, decidida pelo PAR (vértice × face). A amostra é de P (penetrante) e cai numa faixa de
// A (alvo). Cada lado é face (perfil dos dois lados do ponto) ou quina (o perfil acaba ali: topo, fundo, setor vazio);
// a classificação é do ponto e não da ordem dos corpos, então trocar a ordem só troca o sinal:
//  - face de A (contra face ou quina de P): a normal de A, como sempre (contorno.ts, por altura: y ± 1,5 mm);
//  - quina de A contra face de P: a normal da face de P, invertida (a regra clássica vértice × face; o upper de
//    uma rampa embaixo contra a base de um disco);
//  - quina × quina: a de A com ∂r/∂y = 0 (a face vertical da faixa de A).
// Do lado de P a amostra está no meio da faixa f, e meio ± 1,5 mm cai numa fronteira de faixa de 1 mm (o float decide
// k+1 ou k+2): as vizinhas de P são por índice de faixa (coladas em f), com a distância real entre os meios.
// A normal de P só vale se não vira a profundidade do avesso: ela tem de ter componente na radial de A no ponto
// (n·ρ̂_A > 0), senão a profundidade (r − ρ)·(n·ρ̂_A) trocaria de sinal e uma folga iria ao solver como penetração
// (lobo grande de P, normal quase tangente). Aí fica a de A.
// Riscos (registro): a classificação de A muda de uma vez quando perfil surge ou some a 1,5 mm do ponto; a quina ×
// quina é horizontal no quadro de A, e com os beys inclinados isso alterna conforme quem é A.

import { rotate, conj } from '../core/quat.ts';
import type { BeySpec, FaixaContorno } from './bey-spec.ts';
import type { Corpo } from './corpo.ts';
import { normalComInclinacao, normalNaFace, normalNoPonto, raioNoAngulo } from './contorno.ts';

export interface Normal3 { readonly x: number; readonly y: number; readonly z: number }

/** A faixa de índice k se está colada na `borda` (a altura da fronteira com f) e tem perfil em θ, com o raio. */
function colada(spec: BeySpec, k: number, borda: number, cima: boolean, theta: number): { g: FaixaContorno; r: number } | null {
  const g = spec.contorno[k];
  if (!g || Math.abs((cima ? g.y0 : g.y1) - borda) > 1e-9) return null;
  const r = raioNoAngulo(g, theta);
  return r > 0 ? { g, r } : null;
}

/** ∂r/∂y de P na faixa f por índice: as duas coladas, pela distância entre os meios; null numa quina de P. */
export function inclinacaoDaFaixa(spec: BeySpec, f: FaixaContorno, theta: number): number | null {
  const k = spec.contorno.indexOf(f);
  const cima = colada(spec, k + 1, f.y1, true, theta), baixo = colada(spec, k - 1, f.y0, false, theta);
  if (!cima || !baixo) return null;
  return (cima.r - baixo.r) / ((cima.g.y0 + cima.g.y1) / 2 - (baixo.g.y0 + baixo.g.y1) / 2);
}

/**
 * Normal para fora de A no ponto, no quadro de A. yA, φ, (qx, qz): o ponto no quadro de A (altura acima do fundo
 * da ponta, ângulo e o vetor horizontal desde o eixo); f, θ: a faixa e o ângulo da amostra de P.
 */
export function normalDoContato(A: Corpo, P: Corpo, yA: number, phi: number, qx: number, qz: number, f: FaixaContorno, theta: number): Normal3 {
  const faceA = normalNaFace(A.spec, yA, phi);
  if (faceA) return faceA;
  const dyP = inclinacaoDaFaixa(P.spec, f, theta);
  if (dyP === null) return normalNoPonto(A.spec, yA, phi); // quina × quina
  const nP = normalComInclinacao(f, theta, dyP);
  const n = rotate(conj(A.q), rotate(P.q, { x: nP.x, y: nP.y, z: nP.z }));
  if (-(n.x * qx + n.z * qz) <= 0) return normalNoPonto(A.spec, yA, phi); // contra a radial de A
  return { x: -n.x, y: -n.y, z: -n.z };
}
