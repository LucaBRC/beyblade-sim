// claude---(sfx-gemini)
export interface EstadoVolume {
  readonly volume: number;
  readonly mudo: boolean;
}

export const ESTADO_VOLUME_INICIAL: EstadoVolume = {
  volume: 0.7,
  mudo: false,
};

export function calcularGanhoEfetivo(estado: EstadoVolume): number {
  return estado.mudo ? 0 : estado.volume;
}

export function aplicarTecla(estado: EstadoVolume, code: string): EstadoVolume | null {
  if (code === 'KeyN') {
    return { ...estado, mudo: !estado.mudo };
  }
  if (code === 'Minus' || code === 'NumpadSubtract') {
    return { ...estado, volume: Math.max(0, Math.round((estado.volume - 0.1) * 10) / 10), mudo: false };
  }
  if (code === 'Equal' || code === 'NumpadAdd') {
    return { ...estado, volume: Math.min(1, Math.round((estado.volume + 0.1) * 10) / 10), mudo: false };
  }
  return null;
}

export function textoHudVolume(estado: EstadoVolume): string {
  if (estado.mudo) return 'som mudo · N mudo · -/= volume';
  return `som ${Math.round(estado.volume * 100)}% · N mudo · -/= volume`;
}
