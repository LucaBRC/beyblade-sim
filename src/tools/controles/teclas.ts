// claude---(controles-manuais)
// As teclas dos golpes manuais (e.code) e o parâmetro de URL da CPU. A tela (visao/interface-batalha.ts) só consulta.
// C, V, B, N, M, E, F (painel dos golpes em teste), G, H, I, J, K, L, O, Q, R, S, T e os números já têm dono na batalha (depuração, look, preset, mudo,
// modelo...), por isso o
// Desvio do 1P é o D. O 2P: teclado numérico, ou vírgula, ponto e barra (o ponto só vale fora da pausa: na pausa é o passo a passo).
import type { NomeGolpe } from '../../sim/comandos.ts';

export const GOLPES_DAS_TECLAS: Readonly<Record<string, readonly [0 | 1, NomeGolpe]>> = {
  KeyZ: [0, 'investida'], KeyX: [0, 'bloqueio'], KeyD: [0, 'desvio'],
  Numpad1: [1, 'investida'], Numpad2: [1, 'bloqueio'], Numpad3: [1, 'desvio'],
  Comma: [1, 'investida'], Period: [1, 'bloqueio'], Slash: [1, 'desvio'],
};

/**
 * claude---(batalha-ativa) as teclas das propostas A e C (livres: A, W, U e o numérico 4–6 não têm outro dono na batalha): o toque da Investida em duas fases e
 * o Inclinar (segurar)
 */
export type AcaoAtiva = 'toque' | 'centro' | 'borda' | 'especial';
export const TECLAS_ATIVAS: Readonly<Record<string, readonly [0 | 1, AcaoAtiva]>> = {
  KeyA: [0, 'toque'], KeyW: [0, 'centro'], KeyU: [0, 'borda'],
  Numpad4: [1, 'toque'], Numpad5: [1, 'centro'], Numpad6: [1, 'borda'],
  KeyP: [0, 'especial'], Numpad7: [1, 'especial'], // claude---(batalha-ativa) o Especial
};

/** A tecla que liga e desliga a CPU do 2P. */
export const TECLA_CPU = 'KeyY';

/** `?cpu=`: quem a CPU joga. Padrão: o 2P (ela cede enquanto o humano aperta as teclas dele). */
const CPU_DA_URL: Readonly<Record<string, readonly [boolean, boolean]>> = {
  '0': [false, false], nenhuma: [false, false], '1p': [true, false], ambos: [true, true], '2p': [false, true]
};
export const cpuDaUrl = (valor: string | null): [boolean, boolean] => { const c = CPU_DA_URL[valor ?? '2p'] ?? [false, true]; return [c[0], c[1]]; };
