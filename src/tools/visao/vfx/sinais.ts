// claude---(vfx-gemini)
import type { Evento } from './evento.ts';
import type { Look } from './looks.ts';

/** O que o evento pede à tela; o maior de cada campo ganha entre os eventos do quadro. */
/** (lx, ly, lz) = onde foi o impacto mais forte do quadro; `peso` é a força dele (0..1) */
export interface Sinais { hitstop: number; tremor: number; clarao: number; anime: number; luz: number; peso: number; lx: number; ly: number; lz: number }
export const novosSinais = (): Sinais => ({ hitstop: 0, tremor: 0, clarao: 0, anime: 0, luz: 0, peso: 0, lx: 0, ly: 0, lz: 0 });
export function limparSinais(s: Sinais): void { s.hitstop = s.tremor = s.clarao = s.anime = s.luz = s.peso = 0; }

export function sinalizar(s: Sinais, ev: Evento, look: Look, hitstop: number, tremor: number, clarao: number, anime: boolean, luz: number): void {
  s.hitstop = Math.max(s.hitstop, hitstop);
  s.tremor = Math.max(s.tremor, tremor);
  s.clarao = Math.max(s.clarao, clarao);
  if (anime) s.anime = 1;
  const luzLook = luz * look.luzes;
  s.luz = Math.max(s.luz, luzLook);
  if (luz + 0.01 > s.peso) {
    s.peso = luz + 0.01;
    s.lx = ev.x; s.ly = ev.y; s.lz = ev.z;
  }
}
