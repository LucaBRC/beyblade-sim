// claude---(vfx-quarks)
// Direção de arte "Partículas (quarks)": efeitos com biblioteca de partículas three.quarks,
// texturas do Kenney Particle Pack, sem bloom, sem aura permanente e com teto rígido de partículas.

import type { Nivel } from '../niveis.ts';
import type { Direcao } from './direcao.ts';
import { filaQuarksGlobal } from '../quarks/fila.ts';

const TREMOR = [0, 0, 0, 0.0012, 0.0028] as const;

export const PARTICULAS_QUARKS: Direcao = {
  sigla: 'Q',
  nome: 'Partículas (quarks)',
  titulo: 'Partículas (quarks)', // claude---(ux-efeitos)
  descricao: 'Partículas com texturas prontas (pacote Kenney, via three.quarks) no choque, atrito, parede, voo e pouso; sem brilho.',
  palco: { fundo: 0x0e1015, hemi: 1.15, sol: 1.55, bloom: null },
  fita: {
    aditiva: false,
    largura: 0.0024,
    cauda: 0.0012,
    vida: 1.5,
    vCheia: 0.5,
    alfa: 0.28,
    queda: 1.2,
    sobe: 0.0003,
    cor: [0.15, 0.15, 0.18],
    brilho: 1,
  },
  fitaNoPiso: true,

  choque(_p, l, n: Nivel) {
    filaQuarksGlobal.enfileirar({ tipo: 'choque', lance: l, nivel: n });
    const fatorBorracha = l.classe === 'borracha' ? 0.7 : 1;
    return (TREMOR[n] ?? 0) * fatorBorracha;
  },

  atrito(_p, l, dt) {
    filaQuarksGlobal.enfileirar({ tipo: 'atrito', lance: l, dt });
  },

  parede(_p, l, n, dt) {
    filaQuarksGlobal.enfileirar({ tipo: 'parede', lance: l, nivel: n, dt });
    return n >= 3 ? 0.0006 : 0;
  },

  poeira(_p, l, dt) {
    filaQuarksGlobal.enfileirar({ tipo: 'poeira', lance: l, dt });
  },

  voo(_p, l, forca, dt) {
    filaQuarksGlobal.enfileirar({ tipo: 'voo', lance: l, forca, dt });
  },

  pouso(_p, l) {
    filaQuarksGlobal.enfileirar({ tipo: 'pouso', lance: l });
    return 0.0005;
  },

  ringOut(_p, l) {
    filaQuarksGlobal.enfileirar({ tipo: 'ring-out', lance: l });
    return 0.0018;
  },

  parou(_p, l) {
    filaQuarksGlobal.enfileirar({ tipo: 'parou', lance: l });
    return 0;
  },
};
