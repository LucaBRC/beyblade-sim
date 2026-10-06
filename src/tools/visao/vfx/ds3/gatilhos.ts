// claude---(leva-efeitos-sons)
// Quando cada efeito do 3DS sai: os mesmos gatilhos das outras direções (choque, atrito, parede, poeira, voo, pouso, ring out,
// parou), traduzidos em pedidos ao pool. Puro. A aura é rajada curta presa ao bey, nunca contínua (cortada pelo dono em 03-10).
//   faíscas (attack01..03): choque por nível, atrito, batida de parede · onda de choque (impact01..03): choque forte, fortíssimo
//   e ring out · vento (wind01..03): ponta deslizando, raspão de parede, pouso, parou · rastro (boost01): voo e corrida rápida
//   aura (red/blue por lado, gold no fortíssimo e no ring out): choque forte, fortíssimo e pouso.

import type { Nivel } from '../niveis.ts';
import { AURA_DO_LADO } from './catalogo.ts';
import type { Lance } from '../direcoes/direcao.ts';
import { poolDs3 as P } from './pool.ts';

/** a corrida rápida (m/s) a partir da qual a ponta deixa rastro; abaixo, só o vento */
const CORRIDA = 0.8;

const noPonto = (l: Lance) => ({ x: l.x, y: l.y, z: l.z, cor: l.cor });
const noPiso = (l: Lance, mult = 1) => ({ x: l.x, y: l.piso, z: l.z, cor: l.cor, mult });
/** o rastro fica atrás do bey: +Z do modelo aponta contra a velocidade */
const atras = (l: Lance): number => Math.atan2(-l.vx, -l.vz);

function aura(lado: number, dourada: boolean): void {
  const nome = dourada ? 'gold' : (AURA_DO_LADO[lado] ?? 'blue');
  P.criar(nome, { x: 0, y: 0, z: 0, segue: lado });
}

export function choque(l: Lance, n: Nivel): void {
  if (n === 0) return;
  const metal = l.classe !== 'borracha';
  if (metal) {
    if (n === 1) P.criar('attack01', { ...noPonto(l), mult: 0.8 });
    else if (n === 2) { P.criar('attack01', noPonto(l)); P.criar('attack02', noPonto(l)); }
    else P.criar('attack03', { ...noPonto(l), mult: n === 4 ? 1.25 : 1 });
  }
  if (n === 3) P.criar('impact01', noPonto(l));
  if (n === 4) P.criar('impact02', { ...noPonto(l), mult: 1.2 });
  if (n >= 3) { aura(l.lado, n === 4); aura(1 - l.lado, false); }
}

export function atrito(l: Lance): void {
  if (P.liberar('attack01', l.lado, 0.14)) P.criar('attack01', { ...noPonto(l), mult: 0.55 });
}

/** batida (dt = 0, nível ≥ 2): faíscas e vento; raspão (dt > 0): só o vento, a cada 0,4 s */
export function parede(l: Lance, n: Nivel, dt: number): void {
  if (dt === 0) {
    if (l.classe !== 'borracha') P.criar('attack01', { ...noPonto(l), mult: 0.7 + 0.15 * n });
    if (P.liberar('wind02', l.lado, 0.25)) P.criar('wind02', noPiso(l));
  } else if (P.liberar('wind02', l.lado, 0.4)) P.criar('wind02', noPiso(l, 0.8));
}

export function poeira(l: Lance): void {
  if (l.vel >= 0.4 && P.liberar('wind01', l.lado, 0.45)) P.criar('wind01', noPiso(l));
  if (l.vel >= CORRIDA && P.liberar('boost01', l.lado, 0.12)) P.criar(
    'boost01', { ...noPonto(l), y: l.piso + 0.004, yaw: atras(l), mult: 0.8 + 0.3 * Math.min(1, l.vel - CORRIDA) }
  );
}

export function voo(l: Lance, forca: number): void {
  if (forca < 0.3 || l.vel < 0.3 || !P.liberar('boost01', l.lado, 0.07)) return;
  P.criar('boost01', { ...noPonto(l), yaw: atras(l), mult: 0.7 + 0.5 * forca });
}

export function pouso(l: Lance): void {
  P.criar('wind03', noPiso(l));
  aura(l.lado, false);
}

export function ringOut(l: Lance): void {
  P.criar('impact03', noPonto(l));
  P.criar('attack03', { ...noPonto(l), mult: 1.3 });
  aura(l.lado, true);
}

export function parou(l: Lance): void { P.criar('wind01', noPiso(l, 0.8)); }
