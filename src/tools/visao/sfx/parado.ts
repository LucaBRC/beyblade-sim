// claude---(sfx-gemini)

export interface EstadoParado {
  readonly ultimoTick: number;
  readonly ultimoTempoParede: number; // s
}

export const ESTADO_PARADO_INICIAL: EstadoParado = {
  ultimoTick: -1,
  ultimoTempoParede: 0,
};

export function atualizarParado(estado: EstadoParado, tickAtual: number, agoraParede: number): { estado: EstadoParado, parado: boolean } {
  if (tickAtual !== estado.ultimoTick) {
    return {
      estado: { ultimoTick: tickAtual, ultimoTempoParede: agoraParede },
      parado: false,
    };
  }
  
  const delta = agoraParede - estado.ultimoTempoParede;
  const parado = delta > 0.1;
  return { estado, parado };
}
