// claude---(sfx-gemini)
export const CANAL_RASPAO_VAZIO = { alvo: 0, taxa: 1, fimJanela: 0, torr: 0, borracha: false };
export type CanalRaspao = typeof CANAL_RASPAO_VAZIO;
export function alimentarRaspao() { return CANAL_RASPAO_VAZIO; }
export function ganhoRaspao() { return 0; }
