// claude---(coice-falso)
// Borda circular no contato bey × bey. Uma borda circular girando em torno do próprio eixo não sai do lugar:
// o giro dela não pode pôr velocidade na normal. No chão (contato-roda-chao.ts) a roda é sempre a borda
// circular e o chão nunca gira: a normal fica ⊥ à tangente da roda. No bey × bey, a amostra é de P e a
// normal sai da superfície de A ali; quem dá a normal é a borda mais lisa em volta do ponto:
//  - P circular num arco mais largo que o de A (A num flanco, num dente que chega na janela varrida do tick,
//    ou no topo estreito de um lobo): o contato de verdade é a quina ou a face do lobo de A contra a borda de
//    P, e a normal fica ⊥ à tangente da borda de P;
//  - senão (A tão liso quanto P, ou P com lobo): fica a normal de A, que num arco circular de A já é ⊥ à
//    tangente de A (a quina de P contra a face de A).

import type { FaixaContorno } from './bey-spec.ts';
import { raioNoAngulo } from './contorno.ts';

/** a borda é circular onde as amostras ficam a até isto do raio no ponto, m */
export const TOLERANCIA_CIRCULAR = 0.0001;
/** o arco circular é medido até isto de cada lado, rad (15°) */
const ARCO_MAXIMO = Math.PI / 12;
const DOIS_PI = 2 * Math.PI;

/**
 * Meia largura do arco circular em volta de θ, rad: até onde as amostras dos dois lados ficam a
 * TOLERANCIA_CIRCULAR do raio em θ (o menor dos dois lados, até ARCO_MAXIMO). 0 se θ está num flanco
 * (as amostras i − 1 a j + 1 em volta de θ já saem da tolerância).
 */
export function arcoCircular(f: FaixaContorno, theta: number): number {
  const n = f.raios.length;
  const passo = DOIS_PI / n;
  let u = (theta / DOIS_PI) * n;
  u -= Math.floor(u / n) * n;
  const i = Math.floor(u) % n;
  const r = raioNoAngulo(f, theta);
  const longe = (k: number): boolean => Math.abs((f.raios[(((k % n) + n) % n)] as number) - r) > TOLERANCIA_CIRCULAR;
  if (longe(i - 1) || longe(i) || longe(i + 1) || longe(i + 2)) return 0;
  const teto = Math.ceil(ARCO_MAXIMO / passo) + 1; // + 1: os dois lados alcançam ARCO_MAXIMO com qualquer fração
  let esq = 1, dir = 2;
  while (esq < teto && !longe(i - esq - 1)) esq++;
  while (dir < teto && !longe(i + dir + 1)) dir++;
  return Math.min(ARCO_MAXIMO, (u - Math.floor(u) + esq) * passo, (dir - (u - Math.floor(u))) * passo);
}

/**
 * A normal tem de ser ⊥ à tangente da borda de P: P circular em θ (faixa f) num arco mais largo que o de A em φ
 * (faixa fa). O arco de A é 0 se o raio varrido de A no tick (`varrido`) passa do raio atual (um dente chega).
 */
export function soGiraDeP(f: FaixaContorno, theta: number, fa: FaixaContorno, phi: number, varrido: number): boolean {
  const arcoP = arcoCircular(f, theta);
  if (arcoP === 0) return false;
  const arcoA = varrido - raioNoAngulo(fa, phi) > TOLERANCIA_CIRCULAR ? 0 : arcoCircular(fa, phi);
  return arcoP > arcoA;
}
