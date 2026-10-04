// claude---(tela-lancamento)
// A lógica pura da barra de lançamento (tela do modo Arcade): a agulha que vai e volta, a posição que vira força e a faixa verde.
// Emprestado do beyblade-arena (acervo/referencias/beyblade-arena, src/game.ts: o medidor vai e volta a 1,15 por segundo e um toque o trava).
// A agulha é tempo de tela, fora do sim: só a força travada entra na rodada (comandos `lancar`, que vão no replay).
// A faixa verde é uma GUIA, sem bônus de física: o centro é a força que a CPU de nível 3 escolheria para o bey (cpu-lancamento.ts).
import { forcaDaCpu } from '../../../game/cpu-lancamento.ts';

/** voltas de 0 a 1 por segundo da agulha (o arena: 1,15; ida e volta levam ~1,74 s) */
export const VELOCIDADE_AGULHA = 1.15;
/** meia-largura da faixa verde, em posição da agulha (a faixa toda é de forcaMin a forcaMax) */
export const MEIA_LARGURA_GUIA = 0.05;

/** A posição da agulha (0 a 1) `t` segundos depois de largar de 0: onda triangular, ida e volta sem parar. */
export function posicaoDaAgulha(t: number, velocidade: number = VELOCIDADE_AGULHA): number {
  const ciclo = Math.max(0, t) * velocidade;
  const k = ciclo - 2 * Math.floor(ciclo / 2); // 0 a 2: [0,1] é a ida, [1,2] a volta
  return k <= 1 ? k : 2 - k;
}

/** A força (fração do giro máximo) de uma posição da agulha: forcaMin na esquerda (0), forcaMax na direita (1). */
export function forcaDaPosicao(posicao: number, min: number, max: number): number {
  return min + (max - min) * Math.min(1, Math.max(0, posicao));
}

export interface Guia {
  /** o ponto do estilo do bey na faixa, 0 a 1 */
  readonly centro: number;
  /** a faixa verde, cortada nas pontas da barra (o ataque, em 1, fica em [0,95; 1]) */
  readonly de: number;
  readonly ate: number;
}

/** A faixa verde de um bey: centro = a força da CPU de nível 3 (sem erro e sem viés: sorteio 0,5) na faixa de 0 a 1. */
export function guiaDoBey(tipo: string): Guia {
  const centro = forcaDaCpu(tipo, 3, 0, 1, 0.5);
  return { centro, de: Math.max(0, centro - MEIA_LARGURA_GUIA), ate: Math.min(1, centro + MEIA_LARGURA_GUIA) };
}

/** A agulha parou dentro da faixa verde (as bordas contam). */
export function perfeito(posicao: number, guia: Guia): boolean {
  return posicao >= guia.de && posicao <= guia.ate;
}
