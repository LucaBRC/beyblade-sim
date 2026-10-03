// claude---(rastro-visao)
// De onde sai o rastro de linha e como se amostra sem serrilhado. O fundo da ponta oscila a 80–150 Hz com o eixo;
// amostrado a cada 8 ticks (250 Hz), perto de Nyquist, isso vira dente de serra. Aqui cada ponto do rastro é a MÉDIA
// dos ticks de uma janela que termina no tick amostrado (média móvel retangular, com zeros em 2000/janela Hz).
// Janela de 24 ticks (12 ms): zeros em 83 e 167 Hz, e 80–150 Hz saem com ganho <= 0,22. O centro de massa quase não
// oscila (0,1–0,8 mm), então usa a janela mínima (8 ticks, o passo da amostragem). Sem three; só LÊ o anel de poses.

import type { AnelDePoses } from './poses.ts';

export type FonteRastro = 'cm' | 'ponta';

/** Passo da amostragem do rastro, em ticks (2000/8 = 250 pontos por segundo). */
export const CADA_PONTO = 8;
/** Janela da média, em ticks, por fonte. */
export const JANELA: Readonly<Record<FonteRastro, number>> = { cm: 8, ponta: 24 };
/** Rótulo curto para o HUD. */
export const ROTULO: Readonly<Record<FonteRastro, string>> = { cm: 'centro de massa', ponta: 'ponto da ponta' };

/** Folga sobre o chão analítico para a linha do CM (a malha do estádio é uma grade e passa um pouco acima dele em trechos). */
export const FOLGA_CM = 0.0007;

export const outraFonte = (f: FonteRastro): FonteRastro => (f === 'cm' ? 'ponta' : 'cm');

/** `?rastro=ponta` abre no ponto da ponta; qualquer outra coisa (ou nada) no centro de massa. */
export const fonteDaUrl = (busca: string): FonteRastro => (new URLSearchParams(busca).get('rastro') === 'ponta' ? 'ponta' : 'cm');

export interface PontoRastro { x: number; y: number; z: number }

/**
 * Ponto do rastro do corpo `lado` no tick `t`: média da fonte nos ticks (t-janela, t] em que o corpo estava ativo
 * (nunca antes do primeiro tick guardado). `null` se o corpo não está ativo em `t`. Centro de massa: x e z médios,
 * projetados no chão por `altura` (vertical). Ponta: média dos três eixos do fundo da ponta (slots 7–9).
 */
export function pontoDoRastro(poses: AnelDePoses, t: number, lado: number, fonte: FonteRastro, altura: (x: number, z: number) => number): PontoRastro | null {
  const d = poses.d, janela = JANELA[fonte], de = Math.max(t - janela + 1, poses.primeiro, 0);
  if (d[poses.indice(t, lado) + 10] !== 1) return null;
  let sx = 0, sy = 0, sz = 0, n = 0;
  for (let u = de; u <= t; u++) {
    const k = poses.indice(u, lado);
    if (d[k + 10] !== 1) continue;
    const o = fonte === 'cm' ? 0 : 7;
    sx += d[k + o] as number; sy += d[k + o + 1] as number; sz += d[k + o + 2] as number; n++;
  }
  const x = sx / n, z = sz / n;
  return { x, y: fonte === 'cm' ? altura(x, z) + FOLGA_CM : sy / n, z };
}
