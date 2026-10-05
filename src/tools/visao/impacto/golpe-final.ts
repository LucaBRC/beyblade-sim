// claude---(golpe-final)
// O golpe que decidiu a rodada, para o replay instantâneo do fim (opção ?golpeFinal=1, desligada): o choque bey × bey MAIS FORTE
// (o impulso pedido, sem o teto; o mais recente no empate) até JANELA s antes do fato que encerrou. O mais forte, e não o último:
// na tela de hoje o tombo final vem muitas vezes de um toque fraco (o bey já está a ~5% do giro), e o golpe que o pôs ali é o que
// merece o replay (medido: 65 de 135 rodadas com o último golpe < 0,026 N·s). Na tela de hoje o tombo final vem ~0,2 s
// depois do último golpe e a câmera lenta do fim (fim-rodada.ts) começava no tombo: o golpe passava em velocidade normal
// (docs/agentes/diagnostico-batalhas.md). Puro: só lê os fatos.
import type { Fato } from '../../../sim/comandos.ts';
import { DT } from '../../../sim/mundo.ts';

/** s antes do fim em que ainda procuro o golpe (o anel de poses guarda 2,048 s; a câmera lenta é ignorada além de 1,5 s) */
export const JANELA_GOLPE = 1.2;
/** s de sim antes do golpe em que o replay começa (o golpe chega ~0,4 s de parede depois, a 0,35×) */
export const ANTES_DO_GOLPE = 0.15;

/** golpe de verdade, N·s (Δv ≈ 0,1 m/s num bey de 40 g): abaixo disso é raspão */
export const GOLPE_MINIMO = 0.004;

/** Tick do golpe decisivo, ou null (nenhum choque ≥ limiar na janela: sleep-out sozinho, auto-KO). */
export function golpeDecisivo(fatos: readonly Fato[], tickFim: number, limiar: number): number | null {
  const desde = tickFim - Math.round(JANELA_GOLPE / DT);
  let melhor: number | null = null, maior = -1;
  for (let i = fatos.length - 1; i >= 0; i--) {
    const f = fatos[i]!;
    if (f.tick > tickFim) continue;
    if (f.tick < desde) break;
    const j = f.tipo === 'choque' ? f.impulsoLivre ?? f.impulso : -1;
    if (j >= limiar && j > maior) { maior = j; melhor = f.tick; }
  }
  return melhor;
}

/** Tick em que o replay começa (nunca antes do lançamento). */
export const inicioDoReplay = (tickGolpe: number): number => Math.max(0, tickGolpe - Math.round(ANTES_DO_GOLPE / DT));
