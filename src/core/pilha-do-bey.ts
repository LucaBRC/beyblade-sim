// claude---(pilha-assento)
// Pilha das 5 peças por assento (mm), a mesma conta para src/content/compilar-bey.ts e pipeline/manifesto-bey.ts.
// A roda fica com o fundo da borda (r ≥ RAIO_DA_BORDA_MM) no hR da fonte; o track sobe até encostar no fundo do cubo da roda; a ponta fica com o fundo
// em 0 (encaixada no track); a clear wheel desce até encostar na roda; a face desce até encostar na clear wheel ou na
// roda, o que vier primeiro. O parafuso da face entra no track (rosca) e a ponta entra no track (baioneta): esses
// pares não assentam ninguém. Por quê (medidas contra os STLs do bey montado): pipeline/LEIA-ME.md.
import { EROSAO_CELULAS, erodir, folgaMinima } from './assento.ts';
import type { MapaDeAltura } from './assento.ts';

export const PECAS_DA_PILHA = ['ponta', 'track', 'roda', 'clearWheel', 'face'] as const;
export type PecaDaPilha = typeof PECAS_DA_PILHA[number];
// claude---(sistema-4d) o fundo 4D (X:D, F:D) é ponta e track numa peça só: a pilha dele não tem track
/** As peças que todo bey tem; o track é opcional. */
export type PecaFixa = Exclude<PecaDaPilha, 'track'>;
/** Uma entrada por peça; sem `track`, o bey tem fundo 4D. */
export type EntradasDaPilha<T> = Readonly<Record<PecaFixa, T>> & { readonly track?: T };
/** Deslocamento de cada peça; `track` só existe se o bey tem track. */
export type DeslocamentosDaPilha = Record<PecaFixa, number> & { track?: number };

/**
 * claude---(pilha-assento) Raio a partir do qual o fundo da roda é a borda, mm. hR da fonte = fundo da borda da roda
 * (STL montados ericgallant24, thingiverse 6543894: Storm 25,10, Libra 26,675 mm de altura total). Com a borda no hR a
 * altura montada erra −0,05 (Storm) e +0,03 mm (Libra); com o cubo (yMin) no hR, +0,45 e +1,83. O Δborda (fundo da borda
 * − yMin) é o mesmo para qualquer limiar de 16 a 20 mm (Storm 0,50, Libra 1,80, Meteo e Rock 0); a 22 mm a Meteo
 * sobe 0,26 mm; abaixo de 16 mm entra o cubo.
 */
export const RAIO_DA_BORDA_MM = 16;

/** Menor fundo (mm, no quadro da peça) das células com o centro a ≥ raioMm do eixo. */
export function fundoDaBorda(m: MapaDeAltura, raioMm: number = RAIO_DA_BORDA_MM): number {
  const r2 = raioMm * raioMm;
  let f = Infinity;
  for (let a = 0; a < m.nx; a++) {
    for (let b = 0; b < m.nz; b++) {
      const x = (m.i0 + a + 0.5) * m.passoMm, z = (m.j0 + b + 0.5) * m.passoMm;
      const v = m.fundo[a * m.nz + b] as number;
      if (x * x + z * z >= r2 && v < f) f = v;
    }
  }
  if (f === Infinity) throw new Error(`pilha: roda sem borda (nenhuma célula a r ≥ ${raioMm} mm)`);
  return f;
}

export interface EntradaDaPilha {
  /** menor y da peça no quadro da malha, mm */
  readonly yMinMm: number;
  readonly mapa: MapaDeAltura;
}

/** Deslocamento em y (mm) que leva cada peça do quadro dela ao quadro do bey (y = 0 no fundo da ponta). */
export function pilhaPorAssento(
  hRmm: number,
  p: EntradasDaPilha<EntradaDaPilha>,
  k: number = EROSAO_CELULAS,
  clearWheelSobARodaMm?: number, // claude---(integra-stl) core de roda 4D: o fundo dele fica tanto abaixo do fundo da roda
  fixos?: { readonly track?: number; readonly face?: number }, // claude---(integra-assets) idem para o track e a face (mm), quando o cubo da roda é fechado
): DeslocamentosDaPilha {
  const e = (c: PecaFixa) => erodir(p[c].mapa, k);
  const roda = e('roda'), cw = e('clearWheel'), face = e('face');
  const folga = (baixo: MapaDeAltura, cima: MapaDeAltura, nome: string): number => {
    const f = folgaMinima(baixo, cima);
    if (f === Infinity) throw new Error(`pilha: ${nome} sem célula em comum`);
    return f;
  };
  const dyRoda = hRmm - fundoDaBorda(p.roda.mapa); // claude---(pilha-assento) borda no hR
  // claude---(integra-stl) o core encaixa no frame (as malhas se sobrepõem no encaixe): a posição vem da montagem, não do assento
  const dyCw = clearWheelSobARodaMm === undefined ? dyRoda - folga(roda, cw, 'roda × clearWheel')
    : dyRoda + p.roda.yMinMm - p.clearWheel.yMinMm - clearWheelSobARodaMm;
  // a face pode não ter célula comum com uma das duas (folga +∞ → −∞ aqui, e o max ignora)
  const dyFaceAssento = Math.max(dyCw - folgaMinima(cw, face), dyRoda - folgaMinima(roda, face));
  const dyFace = fixos?.face === undefined ? dyFaceAssento : dyRoda + p.roda.yMinMm - p.face.yMinMm - fixos.face; // claude---(integra-assets)
  if (dyFaceAssento === -Infinity && fixos?.face === undefined) throw new Error('pilha: face sem célula em comum com a clearWheel nem com a roda');
  const ponta = -p.ponta.yMinMm;
  if (!p.track) return { ponta, roda: dyRoda, clearWheel: dyCw, face: dyFace }; // claude---(sistema-4d) fundo 4D
  return {
    ponta,
    track: fixos?.track === undefined ? dyRoda + folga(erodir(p.track.mapa, k), roda, 'track × roda') // claude---(integra-assets)
      : dyRoda + p.roda.yMinMm - p.track.yMinMm - fixos.track,
    roda: dyRoda,
    clearWheel: dyCw,
    face: dyFace,
  };
}
