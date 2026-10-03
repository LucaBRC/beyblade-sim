// claude---(sfx-gemini)
import * as config from './config.ts';

export function rpmDe(omega: number): number {
  return Math.abs(omega) * 60 / (2 * Math.PI);
}

export interface VozGiro {
  readonly nome: string;
  readonly ganho: number;
  readonly taxa: number;
}

export function mixGiro(rpm: number, rpmReferencia: number): VozGiro[] {
  // Volume geral: curva raiz (rpm / ref)^0.5. Escolha: rpm cai rápido no fim, a raiz suaviza a queda
  // e mantém a presença sonora melhor que uma curva linear.
  const rpmRelativo = Math.max(0, Math.min(1, rpmReferencia > 0 ? rpm / rpmReferencia : 0));
  const volumeGeral = config.VOLUME_BASE.giro * Math.sqrt(rpmRelativo);

  if (rpm <= 0) {
    return config.GIRO.vozes.map(nome => ({ nome, ganho: 0, taxa: 1 }));
  }

  const clampTaxa = (r: number, nom: number) => Math.max(config.GIRO.taxaMin, Math.min(config.GIRO.taxaMax, r / nom));

  // Acha onde o rpm está entre os nominais
  const nominais = config.GIRO.nominais;
  let idx = 0;
  while (idx < nominais.length - 1 && rpm >= nominais[idx + 1]!) {
    idx++;
  }

  const vozes: VozGiro[] = [];
  for (let i = 0; i < config.GIRO.vozes.length; i++) {
    const nome = config.GIRO.vozes[i]!;
    const nominal = nominais[i]!;
    const taxa = clampTaxa(rpm, nominal);

    let ganhoLocal = 0;
    if (rpm <= nominais[0]!) {
      if (i === 0) ganhoLocal = 1;
    } else if (rpm >= nominais[nominais.length - 1]!) {
      if (i === nominais.length - 1) ganhoLocal = 1;
    } else {
      if (i === idx) {
        const n1 = nominais[idx]!;
        const n2 = nominais[idx + 1]!;
        const f = Math.max(0, Math.min(1, (rpm - n1) / (n2 - n1)));
        ganhoLocal = Math.cos(f * Math.PI / 2);
      } else if (i === idx + 1) {
        const n1 = nominais[idx]!;
        const n2 = nominais[idx + 1]!;
        const f = Math.max(0, Math.min(1, (rpm - n1) / (n2 - n1)));
        ganhoLocal = Math.sin(f * Math.PI / 2);
      }
    }

    vozes.push({ nome, ganho: ganhoLocal * volumeGeral, taxa });
  }

  return vozes;
}
