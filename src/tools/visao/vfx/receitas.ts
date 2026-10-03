// claude---(vfx)
// Primitivas de emissão: faíscas, flash, anéis e fumaça nos pools, a partir de um evento. Puro (sem three).
// O molde é reaproveitado; contar() sorteia o resto fracionário para a quantidade esperada.

import { proximo } from '../../../core/prng.ts';
import type { Prng } from '../../../core/prng.ts';
import type { Evento } from './evento.ts';
import type { Look } from './looks.ts';
import type { Molde, Pool } from './pool.ts';

export interface Camadas { readonly faiscas: Pool; readonly brilhos: Pool; readonly aneis: Pool; readonly fumacas: Pool }
export type Cor3 = readonly [number, number, number];

export interface Alvo {
  readonly camadas: Camadas;
  look: Look;
  /** multiplicador do preset de qualidade */
  emissao: number;
  /** cor de cada bey, por índice de corpo */
  readonly cores: readonly Cor3[];
  readonly prng: Prng;
  readonly molde: Molde;
}

const QUENTE: Cor3 = [1, 0.72, 0.28];
export const alea = (a: Alvo): number => proximo(a.prng);

/** Quantidade esperada → inteiro, sorteando o resto fracionário (já com o multiplicador de qualidade). */
export function contar(a: Alvo, x: number): number {
  const v = x * a.emissao, f = Math.floor(v);
  return f + (alea(a) < v - f ? 1 : 0);
}

// claude---(vfx-gemini)
/** Zera o molde no ponto do evento. */
function base(a: Alvo, ev: Evento): Molde {
  const m = a.molde;
  m.x = ev.x; m.y = ev.y; m.z = ev.z; m.vx = m.vy = m.vz = 0; m.arrasto = m.grav = m.quica = 0;
  m.nx = 0; m.ny = 1; m.nz = 0; m.tam0 = 0.001; m.tam1 = 0; m.vida = 0.2; m.r = m.g = m.b = 1;
  return m;
}

// claude---(vfx-gemini)
/** Cor base puxada para a cor do bey `lado` conforme a tinta do look; `forca` 0..1 escala a tinta. */
function pintar(a: Alvo, lado: number, forca: number, brilho: number, corBase: Cor3 = QUENTE): void {
  const m = a.molde, cor = a.cores[lado] ?? corBase, t = Math.min(1, a.look.tinta * forca);
  m.r = (corBase[0] * (1 - t) + cor[0] * t) * brilho;
  m.g = (corBase[1] * (1 - t) + cor[1] * t) * brilho;
  m.b = (corBase[2] * (1 - t) + cor[2] * t) * brilho;
}

// claude---(vfx-gemini)
/** Faíscas: riscos que sobem em leque (ou para todo lado, na explosão) e caem com arrasto e gravidade. */
export function faiscas(a: Alvo, ev: Evento, n: number, vel: number, vida: number, comp: number, esfera: boolean, corBase: Cor3 = QUENTE, lado = ev.a): void {
  const m = base(a, ev);
  for (let i = 0; i < n; i++) {
    const z = alea(a) * 2 - 1, f = alea(a) * 2 * Math.PI, r = Math.sqrt(1 - z * z);
    const dy = esfera ? z : Math.abs(z) * 0.8 + 0.15;
    const v = vel * (0.35 + alea(a) * 1.3);
    m.vx = r * Math.cos(f) * v; m.vy = dy * v; m.vz = r * Math.sin(f) * v;
    m.vida = vida * (0.6 + alea(a) * 0.8);
    m.tam0 = comp * (0.6 + alea(a) * 0.8);
    m.arrasto = 7; m.grav = 5; m.quica = 0.3;
    pintar(a, lado, alea(a), a.look.brilho * (0.6 + alea(a) * 0.4), corBase);
    a.camadas.faiscas.emitir(m);
  }
}

/** Flash: esfera aditiva que incha rápido e some. */
export function flash(a: Alvo, ev: Evento, raio: number, vida: number, intensidade: number, lado = ev.a): void {
  const m = base(a, ev);
  m.vida = vida; m.tam0 = raio * 0.3; m.tam1 = raio;
  pintar(a, lado, 0.35, a.look.brilho * intensidade);
  a.camadas.brilhos.emitir(m);
}

// claude---(vfx-gemini)
/** Anéis de choque: o primeiro perpendicular à normal do contato, os outros deitados no estádio. */
export function aneis(a: Alvo, ev: Evento, n: number, raio: number, intensidade: number, lado = ev.a): void {
  const m = base(a, ev);
  for (let i = 0; i < n; i++) {
    if (i === 0) { m.nx = ev.nx; m.ny = ev.ny; m.nz = ev.nz; } else { m.nx = 0; m.ny = 1; m.nz = 0; }
    m.vida = 0.26 + 0.07 * i;
    // Para dar o efeito de onda atrasada, o segundo anel no piso (i >= 2) começa um pouco maior
    m.tam0 = raio * (0.25 + (i >= 2 ? 0.3 * (i - 1) : 0));
    m.tam1 = raio * (1 + 0.65 * i);
    pintar(a, lado, 0.8, a.look.brilho * 0.7 * intensidade);
    a.camadas.aneis.emitir(m);
  }
}

/** Nuvenzinhas (poeira, borracha): saem em hemisfério ao redor da normal, devagar, e incham. */
export function fumacas(a: Alvo, ev: Evento, n: number, tam: number, cinza: number): void {
  const m = base(a, ev);
  for (let i = 0; i < n; i++) {
    const z = alea(a) * 2 - 1, f = alea(a) * 2 * Math.PI, r = Math.sqrt(1 - z * z), v = 0.02 + alea(a) * 0.05;
    m.vx = (r * Math.cos(f) + ev.nx) * v; m.vy = Math.abs(z) * v * 0.5 + 0.01; m.vz = (r * Math.sin(f) + ev.nz) * v;
    m.vida = 0.4 + alea(a) * 0.4; m.tam0 = tam * 0.35; m.tam1 = tam * (0.8 + alea(a) * 0.6);
    m.arrasto = 3; m.grav = 0;
    m.r = m.g = cinza * (0.85 + alea(a) * 0.3); m.b = m.r * 1.04;
    a.camadas.fumacas.emitir(m);
  }
}

/** Um risco com velocidade dada (rastro de giro): colorido pelo bey, sem gravidade, some rápido. */
export function risco(a: Alvo, x: number, y: number, z: number, vx: number, vy: number, vz: number, vida: number, comp: number, lado: number): void {
  const m = a.molde;
  m.x = x; m.y = y; m.z = z; m.vx = vx; m.vy = vy; m.vz = vz; m.vida = vida; m.tam0 = comp; m.tam1 = 0;
  m.arrasto = 6; m.grav = 0; m.quica = 0; m.nx = 0; m.ny = 1; m.nz = 0;
  pintar(a, lado, 1, a.look.brilho * 1.2);
  a.camadas.faiscas.emitir(m);
}
