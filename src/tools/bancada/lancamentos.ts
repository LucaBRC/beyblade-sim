// claude---(bancada-lancamentos)
// Lançamentos da bancada (spec §5). Quatro estilos; o lado 0 lança em (+120 mm, 0) e o lado 1 em
// (−120 mm, 0), com simetria de ponto (o mesmo sentido de órbita). Bey de giro esquerdo usa o lançador
// esquerdo: a direção sai espelhada sozinha. A perturbação é o erro humano (o tempo da barra), pelo PRNG.

import { proximo } from '../../core/prng.ts';
import type { Prng } from '../../core/prng.ts';
import type { BeySpec } from '../../sim/bey-spec.ts';
import type { LaunchParams } from '../../sim/comandos.ts';

const grau = Math.PI / 180;

export type Estilo = 'normal' | 'sliding' | 'inclinado' | 'fraco';

export const ESTILOS: Readonly<Record<Estilo, { inclinacao: number; velocidade: number; fracaoGiro: number }>> = {
  normal: { inclinacao: 10 * grau, velocidade: 0.5, fracaoGiro: 1 },
  sliding: { inclinacao: 25 * grau, velocidade: 1.5, fracaoGiro: 1 },
  inclinado: { inclinacao: 25 * grau, velocidade: 0.5, fracaoGiro: 1 },
  fraco: { inclinacao: 10 * grau, velocidade: 0.3, fracaoGiro: 0.6 },
};

/** distância do centro em que cada lado lança, m */
export const RAIO_LANCAMENTO = 0.12;

/** `omegaLancador`: giro do lançador, rad/s (dados: fisica.lancadorRpm). */
export function lancamento(spec: BeySpec, lado: 0 | 1, estilo: Estilo, omegaLancador: number): LaunchParams {
  const e = ESTILOS[estilo];
  const x = lado === 0 ? RAIO_LANCAMENTO : -RAIO_LANCAMENTO;
  // giro direito no lado 0 sai para +z; o lado 1 e o lançador esquerdo espelham
  const direcao = (lado === 0 ? 1 : -1) * spec.sentido * (Math.PI / 2);
  return { x, z: 0, inclinacao: e.inclinacao, direcao, velocidade: e.velocidade, omega: e.fracaoGiro * omegaLancador, alturaQueda: 0.01 };
}

/** ±5 mm na posição, ±3° na inclinação e na direção, ±8% no giro e na velocidade, e a fase da roda
 * numa volta inteira (que parte do metal encara o outro bey). */
export function perturbar(p: LaunchParams, prng: Prng): LaunchParams {
  const u = (): number => 2 * proximo(prng) - 1;
  return {
    ...p,
    x: p.x + 0.005 * u(),
    z: p.z + 0.005 * u(),
    inclinacao: p.inclinacao + 3 * grau * u(),
    direcao: p.direcao + 3 * grau * u(),
    omega: p.omega * (1 + 0.08 * u()),
    velocidade: p.velocidade * (1 + 0.08 * u()),
    fase: 2 * Math.PI * proximo(prng), // claude---(fase-lancamento) sorteio por último: os outros não mudam
  };
}

/** claude---(lancamento-forca) A força do puxão (fração do giro máximo, 1 = o lançamento de sempre) escala o giro e a velocidade de saída. Com 1 devolve o mesmo objeto. */
export const comForca = (p: LaunchParams, forca: number): LaunchParams => (forca === 1 ? p : { ...p, omega: p.omega * forca, velocidade: p.velocidade * forca });
