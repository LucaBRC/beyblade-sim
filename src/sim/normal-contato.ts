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
  const n = normalBruta(A, P, yA, phi, qx, qz, f, theta);
  const tMax = A.spec.choqueTangenteMax; // claude---(calibrar-pontas) só com o toggle fisica.choqueNormalLimitada
  if (tMax === undefined) return n;
  const lim = limitarNaRadial(n, qx, qz, tMax);
  const vForte = A.spec.choqueVelocidadeForte; // claude---(calibrar-pontas) só com o toggle fisica.choqueNormalPorForca
  if (vForte === undefined || lim === n) return lim;
  const dv = rotate(conj(A.q), { x: P.v.x - A.v.x, y: P.v.y - A.v.y, z: P.v.z - A.v.z });
  return misturarPorForca(n, lim, -(dv.x * n.x + dv.y * n.y + dv.z * n.z), vForte);
}

/**
 * claude---(calibrar-pontas) Normal limitada pela força da pancada (pedido do dono, 05-10-2026: "cada pancadinha tira
 * tudo isso"; hoje um toque leve tira ~19% do giro de cada bey, mais que um golpe médio). `aprox`: a velocidade com que
 * P se aproxima de A pela normal (m/s, centros). Abaixo dela vale a normal limitada (quase radial: pouca alavanca, pouco
 * giro perdido); de `vForte` para cima, a normal do flanco inteira (o smash); no meio, a mistura linear, normalizada.
 * Só + − × ÷ e sqrt.
 */
export function misturarPorForca(bruta: Normal3, limitada: Normal3, aprox: number, vForte: number): Normal3 {
  const s = aprox <= 0 ? 0 : aprox >= vForte ? 1 : aprox / vForte;
  if (s === 0) return limitada;
  if (s === 1) return bruta;
  const x = (1 - s) * limitada.x + s * bruta.x, y = (1 - s) * limitada.y + s * bruta.y, z = (1 - s) * limitada.z + s * bruta.z;
  const m = Math.sqrt(x * x + y * y + z * z);
  return { x: x / m, y: y / m, z: z / m };
}

/**
 * claude---(calibrar-pontas) Limita o ângulo entre a parte horizontal da normal e a radial de A no ponto: a componente
 * tangencial fica ≤ tMax × a radial (só + − × ÷ e sqrt). A vertical fica; o vetor volta a ter norma 1. Normal que não
 * aponta para fora na radial (n·ρ̂ ≤ 0) ou ponto no eixo passam sem mudança.
 */
export function limitarNaRadial(n: Normal3, qx: number, qz: number, tMax: number): Normal3 {
  const q = Math.sqrt(qx * qx + qz * qz);
  if (q === 0) return n;
  const rx = qx / q, rz = qz / q;
  const nr = n.x * rx + n.z * rz;
  if (nr <= 0) return n;
  const tx = n.x - nr * rx, tz = n.z - nr * rz;
  const t = Math.sqrt(tx * tx + tz * tz), teto = tMax * nr;
  if (t <= teto) return n;
  const k = teto / t;
  const x = nr * rx + k * tx, z = nr * rz + k * tz, y = n.y;
  const m = Math.sqrt(x * x + y * y + z * z);
  return { x: x / m, y: y / m, z: z / m };
}

function normalBruta(A: Corpo, P: Corpo, yA: number, phi: number, qx: number, qz: number, f: FaixaContorno, theta: number): Normal3 {
  const faceA = normalNaFace(A.spec, yA, phi);
  if (faceA) return faceA;
  const dyP = inclinacaoDaFaixa(P.spec, f, theta);
  if (dyP === null) return normalNoPonto(A.spec, yA, phi); // quina × quina
  const nP = normalComInclinacao(f, theta, dyP);
  const n = rotate(conj(A.q), rotate(P.q, { x: nP.x, y: nP.y, z: nP.z }));
  if (-(n.x * qx + n.z * qz) <= 0) return normalNoPonto(A.spec, yA, phi); // contra a radial de A
  return { x: -n.x, y: -n.y, z: -n.z };
}
