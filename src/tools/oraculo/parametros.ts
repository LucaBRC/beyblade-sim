// claude---(oraculo-mujoco)
// Fonte única dos números dos cenários do oráculo. O lado nosso usa daqui; o lado MuJoCo lê o
// oraculo/parametros.json que `npm run oraculo -- --parametros` grava a partir daqui.
// O corpo é o Storm Pegasus compilado (massa, l, I1, I3, raio da roda); a ponta muda por cenário.

import { compilarBey } from '../../content/compilar-bey.ts';
import { contornoDeCilindros } from '../../content/contorno-bey.ts';
import type { Dados } from '../../content/carregar.ts';
import type { BeySpec, PontaSpec } from '../../sim/bey-spec.ts';
import { GRAVIDADE } from '../../sim/mundo.ts'; // claude---(ponta-johnson)

export const BEY_DO_ORACULO = 'storm-pegasus-105rf';

export const CENARIOS = {
  precessao: {
    inclinacaoGraus: 10, omega: 500, atrito: 0.8,
    /** raios da bola, m: 0,1 mm (pivô quase fixo, a teoria vale) e 0,5 mm (a bola rola; só o MuJoCo confere) */
    raios: [0.0001, 0.0005],
    segundos: 1.1, descarte: 0.1,
    /** 0,5 ms (o pedido) e 0,1 ms (para ver para onde o MuJoCo converge) */
    dtsMujoco: [0.0005, 0.0001],
  },
  contensou: {
    raio: 0.003, omega: 500, atrito: 0.8,
    /** u = v/(ω·a) varrido (v muda, ω fica) */
    us: [0.1, 0.5, 1, 2, 10],
    /** assenta parado (só girando) antes de dar a velocidade, s */
    assentar: 0.05,
    /** nosso: janela máxima de medida, s, e quanto u pode andar dentro dela */
    janelaMax: 0.01, derivaMax: 0.02,
    dtMujoco: 0.0005,
    /** MuJoCo: o pião pula (ver LEIA-ME); mede a razão dos impulsos em cada pouso durante este tempo, s */
    segundosMujoco: 0.2,
    /** MuJoCo: 1 é o padrão (o resultado); os menores só mostram a sensibilidade */
    impratios: [1, 0.01, 0.001],
  },
  choque: {
    /** cada um a 1 m/s contra o outro: aproximação relativa de 2 m/s */
    velocidade: 1, restituicao: 0.45, atrito: 0.3,
    casos: [
      { nome: 'oposto-desliza', omegaA: 500, sentidoB: -1, omegaB: 300 },
      { nome: 'oposto-gruda', omegaA: 500, sentidoB: -1, omegaB: 450 },
      { nome: 'mesmo-sentido', omegaA: 500, sentidoB: 1, omegaB: 500 },
    ],
    dtMujoco: 0.0005,
  },
} as const;

export interface CorpoDoOraculo { massa: number; I1: number; I3: number; l: number; raioRoda: number }

export function corpoDoOraculo(dados: Dados): CorpoDoOraculo {
  const s = compilarBey(BEY_DO_ORACULO, dados);
  return { massa: s.massa, I1: s.I1, I3: s.I3, l: s.l, raioRoda: s.roda.raio };
}

/** O que vai para o oraculo/parametros.json. */
export const parametrosDoOraculo = (dados: Dados) => ({ bey: BEY_DO_ORACULO, corpo: corpoDoOraculo(dados), cenarios: CENARIOS });

// claude---(ponta-johnson) a lei antiga da ponta plana, t = s/sen θt, é a de agora (t = k·s/(m·g·a), src/sim/tips/disco.ts)
// com k = a·m·g/sen θt: os cenários do oráculo ficam com a mesma ponta de antes
/** Rigidez de inclinação que reproduz um ângulo de transição antigo θt (rad), para a ponta de raio a e o corpo de massa m. */
export const rigidezEquivalente = (a: number, massa: number, anguloTransicao: number): number =>
  (a * massa * GRAVIDADE) / Math.sin(anguloTransicao);

/** Spec com o corpo do oráculo, sem ar, sem quique na ponta, com a ponta dada. */
export function specDoOraculo(corpo: CorpoDoOraculo, ponta: Partial<PontaSpec> & Pick<PontaSpec, 'forma' | 'raio' | 'atrito'>,
  sentido: 1 | -1 = 1): BeySpec {
  const { l, raioRoda } = corpo;
  return {
    id: `oraculo-${ponta.forma}`, nome: 'Oráculo', sentido,
    massa: corpo.massa, I1: corpo.I1, I3: corpo.I3, l,
    roda: { raio: raioRoda, alturaBase: l - 0.004 },
    // faixa de 8 mm centrada no centro de massa: o choque frontal é central
    contorno: contornoDeCilindros([{ raio: raioRoda, y0: l - 0.004, y1: l + 0.004, material: 'metal' }]),
    ar: { c: 0 }, // claude---(oraculo-mujoco) sem ar (formato do ar geométrico)
    restituicao: 0,
    ponta: {
      raioGiro: 0, solta: false, atritoInterno: 0, raioInterno: 0,
      rigidezInclinacao: rigidezEquivalente(ponta.raio, corpo.massa, (2 * Math.PI) / 180), // claude---(ponta-johnson) os 2° de antes
      ...ponta,
    },
  };
}
