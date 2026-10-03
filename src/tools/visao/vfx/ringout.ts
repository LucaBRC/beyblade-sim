// claude---(vfx-gemini)
// Receita do efeito de eliminação (Ring Out)

import type { Evento } from './evento.ts';
import type { Sinais } from './sinais.ts';
import { sinalizar } from './sinais.ts';
import { alea, aneis, contar, faiscas, flash, fumacas } from './receitas.ts'; // claude---(vfx-fim) aneis
import type { Alvo } from './receitas.ts';

export function pontoDeSaida(ex: number, ey: number, ez: number, raioFora: number, altura?: (x: number, z: number) => number) {
  let nx = 0, ny = 1, nz = 0;
  const d = Math.sqrt(ex * ex + ez * ez);
  if (d > 0.001) {
    nx = ex / d; nz = ez / d;
    ex = nx * raioFora;
    ez = nz * raioFora;
    ey = altura ? altura(ex, ez) : ey;
    const inv = 1 / Math.sqrt(1.25);
    nx *= inv; nz *= inv; ny = 0.5 * inv;
  }
  return { x: ex, y: ey, z: ez, nx, ny, nz };
}

export function aplicarRingOut(a: Alvo, ev: Evento, s: Sinais): void {
  const L = a.look;

  // Poeira: 30 a 60 nuvenzinhas saindo para fora e para cima
  const quantFumaca = contar(a, (30 + alea(a) * 30) * L.fumaca);
  // ev.nx, ny, nz (definidos no nucleo.ts) apontam para fora (radial) e para cima
  fumacas(a, ev, quantFumaca, 0.005 + alea(a) * 0.004, 0.55);

  // Detritos: curtos e acinzentados
  const quantDetritos = contar(a, 20 * L.faiscas);
  faiscas(a, ev, quantDetritos, 0.6 * L.velocidade, 0.35, 0.005, true, [0.3, 0.3, 0.3] as const);

  // Clarão no ponto da saída, maior e mais branco
  flash(a, ev, 0.04 * L.flash, 0.18, 1.5, ev.a);

  // claude---(vfx-fim) voltam os anéis e a explosão de faíscas na cor do bey que saiu (o ring out de antes do piloto)
  aneis(a, ev, 2, 0.07, L.anel);
  faiscas(a, ev, contar(a, 160 * L.faiscas), 0.9 * L.velocidade, 0.4, 0.008, true);

  // Sinais de tela
  sinalizar(s, ev, L, 0.07, 0.003 * L.tremor, L.clarao, L.anime, 1);
}
