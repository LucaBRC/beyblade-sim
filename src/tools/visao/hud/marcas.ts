// claude---(selecao-hud)
// A escala da barra de giro do HUD e as marcas de troca de ponta nela. A marca sai da spec compilada (data/ + tuning +
// modo K), nunca de um número escrito aqui: a F:D marca 2500 rpm porque data/parts/tips/f-d.ts diz 2500.
import type { BeySpec } from '../../../sim/bey-spec.ts';

/**
 * Escolha de design, não dado: o fundo da barra de giro, em rpm. O lançador dá 4000–5500 rpm (data/fisica.ts e o
 * comentário da F:D), então um lançamento forte enche a barra quase toda e a queda do giro se lê de relance.
 */
export const ESCALA_RPM = 5500;

export const rpmDe = (radPorS: number): number => (radPorS * 60) / (2 * Math.PI);

/** Os rpm em que a ponta troca, de cima para baixo (a cadeia de `ponta.troca`); vazio se a ponta não troca. */
export function marcasDeTroca(spec: Pick<BeySpec, 'ponta'>): number[] {
  const marcas: number[] = [];
  for (let p = spec.ponta; p.troca !== undefined; p = p.troca.ponta) marcas.push(Math.round(rpmDe(p.troca.abaixoDe)));
  return marcas;
}

/** Fração da barra (0 a 1) para um giro em rpm. */
export const fracaoDaBarra = (rpm: number): number => Math.min(1, Math.max(0, rpm / ESCALA_RPM));
