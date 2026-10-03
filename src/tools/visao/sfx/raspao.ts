// claude---(sfx-gemini)
import type { Evento } from '../vfx/evento.ts';
import type { LimiaresVfx } from '../vfx/niveis.ts';
import * as config from './config.ts';

export interface CanalRaspao {
  readonly ultimo: number | undefined;
  readonly alvo: number;
  readonly taxa: number;
  readonly borracha: boolean;
}

export const CANAL_RASPAO_VAZIO: CanalRaspao = {
  ultimo: undefined,
  alvo: 0,
  taxa: 1,
  borracha: false,
};

export function alimentarRaspao(canal: CanalRaspao, ev: Evento, agora: number, lim: LimiaresVfx): CanalRaspao {
  if (ev.tipo !== 'contato' || ev.par === 'ponta-chao') {
    return canal;
  }

  const temBorracha = ev.materiais[0] === 'borracha' || ev.materiais[1] === 'borracha';
  
  const fatorDeslize = Math.max(0, Math.min(1, ev.deslizamento / config.RASPAO.deslizamentoMax));
  
  let limiarRef = 1;
  if (ev.par === 'bey-bey') {
    limiarRef = lim.impulsoBeyBey.leve;
  } else if (ev.par === 'roda-chao') {
    limiarRef = lim.forcaEstadio.medio;
  }
  
  if (limiarRef <= 0) limiarRef = 1;
  
  let fatorForca = (ev.magnitude / limiarRef);
  fatorForca = Math.max(0, Math.min(1, config.RASPAO.pisoForca + fatorForca * (1 - config.RASPAO.pisoForca)));

  const alvoBase = fatorDeslize * fatorForca;
  const alvoFinal = Math.max(0, Math.min(1, alvoBase * config.VOLUME_BASE.raspao));

  let taxaBase = config.RASPAO.taxaMin + fatorDeslize * (config.RASPAO.taxaMax - config.RASPAO.taxaMin);
  if (temBorracha) {
    taxaBase *= config.RASPAO.fatorBorracha;
  }

  return {
    ultimo: agora,
    alvo: alvoFinal,
    taxa: taxaBase,
    borracha: temBorracha,
  };
}

export function ganhoRaspao(canal: CanalRaspao, agora: number): number {
  if (canal.ultimo === undefined) return 0;
  if (agora - canal.ultimo > config.RASPAO.janelaEspera) {
    return 0;
  }
  return canal.alvo;
}
