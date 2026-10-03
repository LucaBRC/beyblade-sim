// claude---(sfx-gemini)
import type { Fato } from '../../../sim/comandos.ts';
import { classificar, type Limiares } from '../vfx/niveis.ts';
import * as config from './config.ts';

export interface Disparo {
  readonly nome: string;
  readonly volume: number;
  readonly taxa: number;
}

function interpola(valor: number, min: number, max: number, volMin: number, volMax: number): number {
  if (valor <= min) return volMin;
  if (valor >= max) return volMax;
  return volMin + (volMax - volMin) * ((valor - min) / (max - min));
}

export function disparosDoChoque(magnitude: number, materiais: readonly [string, string], lim: Limiares, rodizio: number): Disparo[] {
  const nivel = classificar(magnitude, lim);
  if (nivel === 0) return [];

  let vol = 1;
  let procedurais: string[] = [];
  let principal = '';

  const temBorracha = materiais[0] === 'borracha' || materiais[1] === 'borracha';

  if (nivel === 1) {
    vol = interpola(magnitude, lim.leve, lim.medio, config.VOLUME_CHOQUE.leve.min, config.VOLUME_CHOQUE.leve.max);
    principal = config.SFX_CHOQUE.leve[0];
    procedurais = temBorracha ? ['borracha_leve'] : [config.SFX_CHOQUE.leve[1]];
  } else if (nivel === 2) {
    vol = interpola(magnitude, lim.medio, lim.forte, config.VOLUME_CHOQUE.medio.min, config.VOLUME_CHOQUE.medio.max);
    principal = config.SFX_CHOQUE.medio[0];
    const procIndex = 1 + (rodizio % 3);
    const proc = config.SFX_CHOQUE.medio[procIndex];
    if (proc) procedurais = temBorracha ? ['borracha_leve'] : [proc];
  } else if (nivel === 3) {
    vol = interpola(magnitude, lim.forte, lim.fortissimo, config.VOLUME_CHOQUE.forte.min, config.VOLUME_CHOQUE.forte.max);
    principal = config.SFX_CHOQUE.forte[0];
    procedurais = temBorracha ? ['borracha_forte'] : [config.SFX_CHOQUE.forte[1]];
  } else {
    vol = config.VOLUME_CHOQUE.fortissimo.max;
    principal = config.SFX_CHOQUE.fortissimo[0];
    procedurais = temBorracha ? ['borracha_forte', 'faisca'] : [config.SFX_CHOQUE.fortissimo[1], config.SFX_CHOQUE.fortissimo[2]];
  }

  vol = Math.max(0, Math.min(1, vol));
  
  const volumeBorracha = Math.max(0, Math.min(1, temBorracha ? config.VOLUME_BASE.borracha * vol : vol));

  const disparos: Disparo[] = [{ nome: principal, volume: vol, taxa: 1 }];
  for (const proc of procedurais) {
    const v = proc.startsWith('borracha') ? volumeBorracha : vol;
    disparos.push({ nome: proc, volume: v, taxa: 1 });
  }

  return disparos;
}

export function disparosDaParede(forca: number, lim: Limiares): Disparo[] {
  const nivel = classificar(forca, lim);
  if (nivel < 3) return [];

  let vol = config.VOLUME_BASE.parede;
  if (nivel === 3) {
    vol = interpola(forca, lim.forte, lim.fortissimo, config.VOLUME_CHOQUE.forte.min, config.VOLUME_CHOQUE.forte.max);
  } else {
    vol = config.VOLUME_CHOQUE.fortissimo.max;
  }
  vol = Math.max(0, Math.min(1, vol * config.VOLUME_BASE.parede));

  return [{ nome: 'bey_hit_wall', volume: vol, taxa: 1 }];
}

export function podeTocar(ultimo: number | undefined, agora: number, cooldown: number): boolean {
  if (ultimo === undefined) return true;
  return (agora - ultimo) >= cooldown;
}

export function disparosDoFato(fato: Fato, primeiroLancamento: boolean): Disparo[] {
  if (fato.tipo === 'lancou') {
    const d: Disparo[] = [
      { nome: 'bey_shoot', volume: config.VOLUME_BASE.lancamento, taxa: 1 },
      { nome: 'lancamento', volume: config.VOLUME_BASE.lancamento, taxa: 1 },
    ];
    if (primeiroLancamento) {
      d.push({ nome: config.SEQUENCIA_CONTAGEM.lancamento, volume: config.VOLUME_BASE.contagem, taxa: 1 });
    }
    return d;
  }
  if (fato.tipo === 'saiu') {
    return [
      { nome: 'bey_out_long', volume: config.VOLUME_BASE.ringout, taxa: 1 },
      { nome: 'ringout', volume: config.VOLUME_BASE.ringout, taxa: 1 },
    ];
  }
  if (fato.tipo === 'parou') {
    if (fato.motivo === 'sem-giro') {
      return [{ nome: 'bey_stop', volume: config.VOLUME_BASE.parouGiro, taxa: 1 }];
    }
    if (fato.motivo === 'tombou') {
      return [{ nome: 'mg_action_bey_fall', volume: config.VOLUME_BASE.tombou, taxa: 1 }];
    }
  }
  return [];
}

export function disparosDaVitoria(): Disparo[] {
  return [
    { nome: 'strm_battle_win', volume: config.VOLUME_BASE.vitoria, taxa: 1 },
    { nome: 'ev_cheer', volume: config.VOLUME_BASE.torcida, taxa: 1 },
  ];
}

export function fatosNovos<T>(fatos: readonly T[], cursor: number): { novos: T[]; novoCursor: number } {
  if (cursor >= fatos.length) return { novos: [], novoCursor: fatos.length };
  return { novos: fatos.slice(cursor), novoCursor: fatos.length };
}
