// claude---(pilha-assento)
// Pilha das 5 peças por assento (mm), a mesma conta para src/content/compilar-bey.ts e pipeline/manifesto-bey.ts.
// A roda fica com o fundo no hR da fonte; o track sobe até encostar no fundo do cubo da roda; a ponta fica com o fundo
// em 0 (encaixada no track); a clear wheel desce até encostar na roda; a face desce até encostar na clear wheel ou na
// roda, o que vier primeiro. O parafuso da face entra no track (rosca) e a ponta entra no track (baioneta): esses
// pares não assentam ninguém. Por quê (medidas contra os STLs do bey montado): pipeline/LEIA-ME.md.
import { EROSAO_CELULAS, erodir, folgaMinima } from './assento.ts';
import type { MapaDeAltura } from './assento.ts';

export const PECAS_DA_PILHA = ['ponta', 'track', 'roda', 'clearWheel', 'face'] as const;
export type PecaDaPilha = typeof PECAS_DA_PILHA[number];

export interface EntradaDaPilha {
  /** menor y da peça no quadro da malha, mm */
  readonly yMinMm: number;
  readonly mapa: MapaDeAltura;
}

/** Deslocamento em y (mm) que leva cada peça do quadro dela ao quadro do bey (y = 0 no fundo da ponta). */
export function pilhaPorAssento(
  hRmm: number,
  p: Readonly<Record<PecaDaPilha, EntradaDaPilha>>,
  k: number = EROSAO_CELULAS,
): Record<PecaDaPilha, number> {
  const e = (c: PecaDaPilha) => erodir(p[c].mapa, k);
  const track = e('track'), roda = e('roda'), cw = e('clearWheel'), face = e('face');
  const folga = (baixo: MapaDeAltura, cima: MapaDeAltura, nome: string): number => {
    const f = folgaMinima(baixo, cima);
    if (f === Infinity) throw new Error(`pilha: ${nome} sem célula em comum`);
    return f;
  };
  const dyRoda = hRmm - p.roda.yMinMm;
  const dyCw = dyRoda - folga(roda, cw, 'roda × clearWheel');
  // a face pode não ter célula comum com uma das duas (folga +∞ → −∞ aqui, e o max ignora)
  const dyFace = Math.max(dyCw - folgaMinima(cw, face), dyRoda - folgaMinima(roda, face));
  if (dyFace === -Infinity) throw new Error('pilha: face sem célula em comum com a clearWheel nem com a roda');
  return {
    ponta: -p.ponta.yMinMm,
    track: dyRoda + folga(track, roda, 'track × roda'),
    roda: dyRoda,
    clearWheel: dyCw,
    face: dyFace,
  };
}
