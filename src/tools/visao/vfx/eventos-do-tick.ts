// claude---(a1-colunas)
// Os fatos de um tick viram eventos do VFX (saiu de nucleo.ts pelo limite de 200 linhas): choque, contato, parou e saiu.
import { DT } from '../../../sim/mundo.ts';
import type { Arena } from '../../../sim/arena.ts';
import type { Choque, Rodada } from '../batalha.ts';
import type { Evento } from './evento.ts';
import type { LimiaresVfx } from './niveis.ts';
import type { Altura } from './pool.ts';
import { pontoDeSaida } from './ringout.ts';

export function eventosDoTick(
  rodada: Rodada, choques: readonly Choque[], lim: LimiaresVfx, arena: Arena | undefined, altura: Altura | undefined
): Evento[] {
  const { mundo } = rodada;
  const fila: Evento[] = [];
    for (const k of choques) {
      fila.push({
        tipo: 'choque', tick: k.tick, x: k.ponto.x, y: k.ponto.y, z: k.ponto.z, nx: k.normal.x, ny: k.normal.y, nz: k.normal.z,
        magnitude: k.impulso, par: 'bey-bey', materiais: k.materiais, deslizamento: 0, a: k.a, b: k.b,
      });
    }
    for (const f of rodada.ultimos) {
      if (f.tipo === 'contato') {
        if (f.par === 'bey-bey') { if (choques.some((k) => k.tick === f.tick)) continue; }
        else if (f.deslizamento < lim.deslizamentoMinimo && f.forca < lim.forcaEstadio.forte) continue;
        fila.push({
          tipo: 'contato', tick: f.tick, x: f.ponto.x, y: f.ponto.y, z: f.ponto.z, nx: f.normal.x, ny: f.normal.y, nz: f.normal.z,
          magnitude: f.par === 'bey-bey' ? f.forca * DT : f.forca, par: f.par, materiais: f.materiais, deslizamento: f.deslizamento, a: f.a, b: f.b,
        });
      } else if (f.tipo === 'parou') { // claude---(vfx-opus) sleep-out: só as direções desenham
        const c = mundo.corpos[f.corpo]!;
        fila.push(
          {
            tipo: 'parou', tick: f.tick, x: c.p.x, y: c.p.y, z: c.p.z, nx: 0, ny: 1, nz: 0, magnitude: 0, par: 'saiu', materiais: ['metal', 'metal'],
            deslizamento: 0, a: f.corpo, b: -1
          }
        );
      } else if (f.tipo === 'saiu') {
        const c = mundo.corpos[f.corpo]!;
        // claude---(vfx-gemini)
        const d = arena ? pontoDeSaida(c.p.x, c.p.y, c.p.z, arena.raioFora, altura) : { x: c.p.x, y: c.p.y, z: c.p.z, nx: 0, ny: 1, nz: 0 };
        fila.push(
          {
            tipo: 'saiu', tick: f.tick, x: d.x, y: d.y, z: d.z, nx: d.nx, ny: d.ny, nz: d.nz, magnitude: 0, par: 'saiu', materiais: ['metal', 'metal'],
            deslizamento: 0, a: f.corpo, b: -1
          }
        );
      }
    }
  return fila;
}
