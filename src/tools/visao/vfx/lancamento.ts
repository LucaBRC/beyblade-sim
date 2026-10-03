// claude---(vfx-gemini)
// Efeitos de rastro e poeira do lançamento dos beys (Let it rip!), ativos no primeiro meio segundo.

import { DT } from '../../../sim/mundo.ts';
import type { Evento } from './evento.ts';
import type { NucleoVfx } from './nucleo.ts';
import { risco, fumacas, contar, alea } from './receitas.ts';

export class LancamentoVfx {
  private tocouPiso = [false, false];
  riscos = 0;
  sopros = [0, 0];

  novaRodada(): void {
    this.tocouPiso = [false, false];
    this.riscos = 0;
    this.sopros = [0, 0];
  }

  processar(n: NucleoVfx, dt: number): void {
    const t = n.relogio.tRender;
    if (t >= 0.5) return;

    const fracao = Math.max(0, 1 - t / 0.5);
    const intensidade = fracao * fracao;
    if (intensidade < 0.01) return;

    const tick = n.tickRender;
    const tickAnterior = Math.max(n.poses.primeiro, tick - 3);
    const dtVel = (tick - tickAnterior) * DT;
    const alvo = n.emissor.alvo;

    for (let lado = 0; lado < n.poses.corpos; lado++) {
      const atual = n.poses.indice(tick, lado);
      if (n.poses.d[atual + 10]! <= 0) continue;

      const px = n.poses.d[atual]!;
      const py = n.poses.d[atual + 1]!;
      const pz = n.poses.d[atual + 2]!;

      if (!this.tocouPiso[lado]) {
        const pontaY = n.poses.d[atual + 8]!;
        const pontaX = n.poses.d[atual + 7]!;
        const pontaZ = n.poses.d[atual + 9]!;
        const chaoY = n.altura ? n.altura(pontaX, pontaZ) : 0;

        if (pontaY <= chaoY + 0.005) {
          this.tocouPiso[lado] = true;
          this.sopros[lado] = (this.sopros[lado] ?? 0) + 1;
          const ev: Evento = {
            tipo: 'contato', tick, x: pontaX, y: chaoY, z: pontaZ, nx: 0, ny: 1, nz: 0,
            magnitude: 0, par: 'ponta-chao', materiais: ['plastico', 'plastico'],
            deslizamento: 0, a: lado, b: -1
          };
          fumacas(alvo, ev, contar(alvo, 25 * alvo.look.fumaca), 0.007, 0.9); // claude---(vfx-fim) segue o look
        }
      }

      if (dtVel <= 0) continue;

      const antigo = n.poses.indice(tickAnterior, lado);
      const vx = (px - n.poses.d[antigo]!) / dtVel;
      const vy = (py - n.poses.d[antigo + 1]!) / dtVel;
      const vz = (pz - n.poses.d[antigo + 2]!) / dtVel;

      const vel = Math.sqrt(vx * vx + vz * vz);
      if (vel < 0.2) continue;

      const quant = contar(alvo, 20 * intensidade * dt * 60 * alvo.look.faiscas); // claude---(vfx-fim) segue o look
      this.riscos += quant;

      for (let i = 0; i < quant; i++) {
        const vidaRisco = 0.25 + alea(alvo) * 0.15;
        const comp = 0.012 + alea(alvo) * 0.013;
        const dirX = -vx / vel + (alea(alvo) - 0.5) * 0.2;
        const dirZ = -vz / vel + (alea(alvo) - 0.5) * 0.2;
        const velRisco = vel * 0.8;

        const rx = px + (alea(alvo) - 0.5) * 0.02;
        const ry = py + (alea(alvo) - 0.5) * 0.01;
        const rz = pz + (alea(alvo) - 0.5) * 0.02;

        risco(alvo, rx, ry, rz, dirX * velRisco, 0, dirZ * velRisco, vidaRisco, comp, lado);
      }
    }
  }
}
