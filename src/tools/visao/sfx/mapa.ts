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

export function disparosDoChoque(magnitude: number, materiais: readonly [string, string], rodizio: number): Disparo[] {
  const lim = config.LIMIARES_CHOQUE;
  const nivel = classificar(magnitude, lim);
  if (nivel === 0) return [];

  const temBorracha = materiais[0] === 'borracha' || materiais[1] === 'borracha';
  const i = rodizio % 3;

  let vol = 1;
  let principal = '';

  if (nivel === 1) {
    vol = interpola(magnitude, lim.leve, lim.medio, config.VOLUME_CHOQUE.leve.min, config.VOLUME_CHOQUE.leve.max);
    principal = temBorracha ? config.SFX_BORRACHA.leve[i]! : config.SFX_CHOQUE.leve[i]!;
  } else if (nivel === 2) {
    vol = interpola(magnitude, lim.medio, lim.forte, config.VOLUME_CHOQUE.medio.min, config.VOLUME_CHOQUE.medio.max);
    principal = temBorracha ? config.SFX_BORRACHA.leve[i]! : config.SFX_CHOQUE.medio[i]!;
  } else if (nivel === 3) {
    vol = interpola(magnitude, lim.forte, lim.fortissimo, config.VOLUME_CHOQUE.forte.min, config.VOLUME_CHOQUE.forte.max);
    principal = temBorracha ? config.SFX_BORRACHA.forte[i]! : config.SFX_CHOQUE.forte[i]!;
  } else {
    vol = config.VOLUME_CHOQUE.fortissimo.max;
    principal = temBorracha ? config.SFX_BORRACHA.forte[i]! : config.SFX_CHOQUE.fortissimo[i]!;
  }

  vol = Math.max(0, Math.min(1, vol));

  // pitch variation Â±3% based on rodizio and magnitude
  const taxa = 0.97 + ((rodizio * 13 + magnitude * 1000) % 6) / 100;

  return [{ nome: principal, volume: vol, taxa }];
}

export function disparosDaParede(forca: number, lim: Limiares, rodizio: number): Disparo[] {
  const nivel = classificar(forca, lim);
  if (nivel < 3) return [];

  let vol = config.VOLUME_BASE.parede;
  if (nivel === 3) {
    vol = interpola(forca, lim.forte, lim.fortissimo, config.VOLUME_CHOQUE.forte.min, config.VOLUME_CHOQUE.forte.max);
  } else {
    vol = config.VOLUME_CHOQUE.fortissimo.max;
  }
  vol = Math.max(0, Math.min(1, vol * config.VOLUME_BASE.parede));
  
  const i = rodizio % 3;
  const taxa = 0.97 + ((rodizio * 17 + forca * 1000) % 6) / 100;

  return [{ nome: config.SFX_CHOQUE.fortissimo[i]!, volume: vol, taxa }];
}

export function podeTocar(ultimo: number | undefined, agora: number, cooldown: number): boolean {
  if (ultimo === undefined) return true;
  return (agora - ultimo) >= cooldown;
}

export function disparosDoFato(fato: Fato, primeiroLancamento: boolean): Disparo[] {
  if (fato.tipo === 'lancou') {
    const d: Disparo[] = [
      { nome: 'lancamento', volume: config.VOLUME_BASE.lancamento, taxa: 1 }
    ];
    if (primeiroLancamento) {
      d.push({ nome: config.SEQUENCIA_CONTAGEM.lancamento, volume: config.VOLUME_BASE.contagem, taxa: 1 });
    }
    return d;
  }
  if (fato.tipo === 'saiu') {
    return [
      { nome: 'ringout', volume: config.VOLUME_BASE.ringout, taxa: 1 }
    ];
  }
  if (fato.tipo === 'parou') {
    if (fato.motivo === 'sem-giro') {
      return [{ nome: 'parou', volume: config.VOLUME_BASE.parouGiro, taxa: 1 }];
    }
  }
  return [];
}

export function fatosNovos<T>(fatos: readonly T[], cursor: number): { novos: T[]; novoCursor: number } {
  if (cursor >= fatos.length) return { novos: [], novoCursor: fatos.length };
  return { novos: fatos.slice(cursor), novoCursor: fatos.length };
}
