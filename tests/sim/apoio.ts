// claude---(testes-sim)
// Bey sintético para os testes analíticos: números redondos, sem ar, sem atrito de giro.

import type { BeySpec, PontaSpec } from '../../src/sim/bey-spec.ts';
import { contornoDeCilindros } from '../../src/content/contorno-bey.ts';
import { moduloEfetivoPonta } from '../../src/content/rigidez-ponta.ts'; // claude---(ponta-johnson)
import fisica from '../../data/fisica.ts'; // claude---(ponta-johnson)

// claude---(ponta-johnson) E* do plástico × plástico do data/fisica.ts (meio das faixas, sem tuning): ~1,73 GPa
const E_PLASTICO = moduloEfetivoPonta(fisica, 'flat', {});

export function specTeste(sobre: Partial<Omit<BeySpec, 'ponta'>> & { ponta?: Partial<PontaSpec> } = {}): BeySpec {
  const { ponta, ...resto } = sobre;
  const raio = ponta?.raio ?? 0.0005; // claude---(ponta-johnson) o k padrão sai do raio já trocado: k = (4/3)·E*·a³
  return {
    id: 'teste',
    nome: 'Teste',
    sentido: 1,
    massa: 0.04,
    I1: 6e-6,
    I3: 1e-5,
    l: 0.02,
    roda: { raio: 0.022, alturaBase: 0.015 },
    contorno: contornoDeCilindros([{ raio: 0.022, y0: 0.015, y1: 0.023, material: 'metal' }]),
    ar: { c: 0 }, // claude---(ar-geometrico)
    restituicao: 0,
    ...resto,
    ponta: {
      forma: 'afiada',
      raio: 0.0005,
      atrito: 1,
      raioGiro: 0,
      rigidezInclinacao: (4 / 3) * E_PLASTICO * raio * raio * raio, // claude---(ponta-johnson)
      solta: false,
      atritoInterno: 0,
      raioInterno: 0,
      ...ponta,
    },
  };
}

/** Lançamento parado no lugar: só giro e inclinação. */
export const lancamentoParado = (omega: number, inclinacao = 0) => ({
  x: 0, z: 0, inclinacao, direcao: 0, velocidade: 0, omega, alturaQueda: 0,
});
