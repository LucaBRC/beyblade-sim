// claude---(vfx-opus)
// As cenas de movimento da demonstração: lançamento, ring-out, rastro de giro e deslize + sleep-out.

import type { Cena } from './cenas.ts';
import { RODA, cada5ms, em, evento, suave } from './cenas.ts';

/** Os dois saem do lançador no alto, descem em arco e pousam em t = 0,25 s; depois andam. */
const lancamento: Cena = {
  id: 'lancamento', titulo: 'lançamento: voo do lançador e pouso', duracao: 0.8, alvo: [0, 0.02], distancia: 0.26,
  quadros: [0.06, 0.13, 0.2, 0.25, 0.27, 0.31, 0.38, 0.55],
  pose(t, lado, o) {
    const s = lado === 0 ? -1 : 1, u = Math.min(1, t / 0.25);
    o.x = s * (0.13 - 0.07 * u - (t > 0.25 ? 0.05 * (t - 0.25) : 0));
    o.z = s * (0.06 - 0.09 * u - (t > 0.25 ? 0.2 * (t - 0.25) : 0));
    o.h = t < 0.25 ? 0.05 * (1 - u * u) : 0; o.ativo = true;
  },
  eventos() { /* o motor acha o voo e o pouso pelas poses */ },
};

/** O azul leva uma pancada, cruza a borda pela saída em 0,59 rad e voa para fora. */
const SAIDA = 0.589, RF = 0.185;
const ringOut: Cena = {
  id: 'ring-out', titulo: 'ring-out pela saída', duracao: 0.9, alvo: [Math.cos(SAIDA) * 0.13, Math.sin(SAIDA) * 0.13], distancia: 0.24,
  quadros: [0.2, 0.33, 0.36, 0.39, 0.44, 0.5, 0.6, 0.8],
  pose(t, lado, o) {
    if (lado === 0) { o.x = Math.cos(SAIDA) * 0.05; o.z = Math.sin(SAIDA) * 0.05; o.h = 0; o.ativo = true; return; }
    const r = 0.06 + 0.4 * t, fora = r > RF;
    o.x = Math.cos(SAIDA) * r; o.z = Math.sin(SAIDA) * r;
    o.h = fora ? (r - RF) * 0.6 - 4 * (t - (RF - 0.06) / 0.4) ** 2 : 0;
    o.ativo = !fora;
  },
  eventos(t0, t1, emitir, y) {
    const ts = (RF - 0.06) / 0.4, x = Math.cos(SAIDA) * RF, z = Math.sin(SAIDA) * RF, k = 1 / Math.sqrt(1.25);
    if (em(ts, t0, t1)) emitir(evento('saiu', ts, x, y(x, z), z, [Math.cos(SAIDA) * k, 0.5 * k, Math.sin(SAIDA) * k], 'saiu', ['metal', 'metal'], 1, -1));
  },
};

/** Rastro: os dois desenham a flor no piso; o vermelho freia e para no fim (o rastro tem de sumir com ele parado). */
const rastro: Cena = {
  id: 'rastro', titulo: 'rastro de giro (o vermelho freia e para no fim)', duracao: 2.4, alvo: [0, 0], distancia: 0.3,
  quadros: [0.4, 0.7, 1.0, 1.3, 1.6, 1.9, 2.15, 2.4],
  pose(t, lado, o) {
    const freio = lado === 0 ? Math.max(0, 1 - Math.max(0, t - 1.4) / 0.6) : 1;
    const fase = lado === 0 ? Math.min(t, 1.4) + (t > 1.4 ? 0.6 * (1 - freio * freio) * 0.5 : 0) : t;
    const a = fase * 5 + lado * Math.PI, r = 0.075 + 0.04 * Math.sin(fase * 13 + lado);
    o.x = Math.cos(a) * r; o.z = Math.sin(a) * r; o.h = 0; o.ativo = true;
  },
  eventos(t0, t1, emitir, y) {
    // a ponta desliza enquanto o bey anda: poeira do deslize (desliza menos quando freia)
    const o = { x: 0, z: 0, h: 0, ativo: true };
    cada5ms(t0, t1, 0, 2.4, (t) => {
      for (let lado = 0; lado < 2; lado++) {
        const desl = lado === 0 ? 0.7 * Math.max(0, 1 - Math.max(0, t - 1.4) / 0.6) : 0.7;
        if (desl < 0.05) continue;
        rastro.pose(t, lado, o);
        emitir(evento('contato', t, o.x, y(o.x, o.z), o.z, [0, 1, 0], 'ponta-chao', ['plastico', 'plastico'], lado, -1, desl));
      }
    });
  },
};

/** Deslize forte na tigela (poeira) e depois o sleep-out do vermelho no centro. */
const deslize: Cena = {
  id: 'deslize-parou', titulo: 'poeira do deslize e sleep-out', duracao: 1.6, alvo: [0, 0], distancia: 0.22,
  quadros: [0.15, 0.3, 0.45, 0.6, 1.0, 1.06, 1.2, 1.5],
  pose(t, lado, o) {
    if (lado === 1) { o.x = 0.08; o.z = -0.05; o.h = 0; o.ativo = true; return; }
    const u = suave(Math.min(1, t / 0.8));
    o.x = -0.09 + 0.08 * u; o.z = 0.04 - 0.04 * u; o.h = 0; o.ativo = t < 1.0;
  },
  eventos(t0, t1, emitir, y) {
    cada5ms(t0, t1, 0, 0.75, (t) => {
      const u = suave(Math.min(1, t / 0.8)), x = -0.09 + 0.08 * u, z = 0.04 - 0.04 * u;
      emitir(evento('contato', t, x, y(x, z), z, [0, 1, 0], 'ponta-chao', ['plastico', 'plastico'], 0, -1, 1.1 * (1 - t / 0.8)));
    });
    if (em(1.0, t0, t1)) emitir(evento('parou', 1.0, -0.01, y(-0.01, 0), 0, [0, 1, 0], 'saiu', ['metal', 'metal'], 0, -1));
  },
};
void RODA;

export const CENAS_MOVIMENTO: readonly Cena[] = [lancamento, ringOut, rastro, deslize];
