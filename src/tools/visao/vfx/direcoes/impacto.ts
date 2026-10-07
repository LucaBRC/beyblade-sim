// claude---(impacto-arena)
// Direção D, "impacto (arena)": o look PADRÃO da batalha desde 03-10-2026. Não desenha partícula nenhuma (sem faísca,
// sem aura, sem o rastro de linha): ligar esta direção só desliga o emissor antigo e põe o palco sem bloom. O que se sente no choque é a câmera
// e o piso, e mora em ../../impacto/ (soco, tremor por roll, câmera viva, onda, poça, luzes, clarão, fim da rodada).
// Cada método devolve tremor 0: o tremor antigo (deslocamento da câmera, vfx/tremor.ts) não entra neste look.

import type { Direcao } from './direcao.ts';

const nada = (): number => 0;

export const IMPACTO: Direcao = {
  sigla: 'D',
  nome: 'impacto (arena)',
  titulo: 'Impacto (arena)', // claude---(ux-efeitos)
  descricao: 'O padrão: sem faíscas. O choque aparece no soco e no tremor da câmera, em ondas e poças no piso e em luzes.',
  palco: { fundo: 0x15171c, hemi: 1.2, sol: 1.5, bloom: null },
  fita: null,
  fitaNoPiso: false,
  choque: nada, atrito: () => {}, parede: nada, poeira: () => {}, voo: () => {}, pouso: nada, ringOut: nada, parou: nada,
};
