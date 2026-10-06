// claude---(vfx-opus)
// As cenas da demonstração das direções de VFX: cada uma é um roteiro curto (poses dos dois beys no tempo + eventos)
// sobre o BB-10 de verdade, e os 8 instantes que viram os quadros da folha. Os eventos têm a mesma forma dos que a
// batalha manda ao motor (vfx/evento.ts); o nível vem forçado, para a folha mostrar sempre o mesmo efeito.

import type { Material } from '../../../sim/bey-spec.ts';
import type { Evento } from '../vfx/evento.ts';
import type { Nivel } from '../vfx/niveis.ts';

/** Pose de um bey na cena: posição no piso (o y sai do estádio), altura da ponta acima do piso, ativo. */
export interface PoseDemo { x: number; z: number; h: number; ativo: boolean }
export type Emitir = (ev: Evento, nivel?: Nivel) => void;

export interface Cena {
  readonly id: string;
  readonly titulo: string;
  readonly duracao: number;
  /** ponto que a câmera olha (x, z) e a distância dela, m */
  readonly alvo: readonly [number, number];
  readonly distancia: number;
  /** 8 instantes, s */
  readonly quadros: readonly number[];
  pose(t: number, lado: number, o: PoseDemo): void;
  /** os eventos do intervalo (t0, t1] */
  eventos(t0: number, t1: number, emitir: Emitir, y: (x: number, z: number) => number): void;
}

const DT = 0.0005;
const MM: readonly [Material, Material] = ['metal', 'metal'];
const BM: readonly [Material, Material] = ['borracha', 'metal'];
export const evento = (tipo: Evento['tipo'], t: number, x: number, y: number, z: number, n: readonly [number, number, number],
  par: Evento['par'], materiais: readonly [Material, Material], a: number, b: number, deslizamento = 0): Evento =>
  ({ tipo, tick: Math.round(t / DT), x, y, z, nx: n[0], ny: n[1], nz: n[2], magnitude: 0, par, materiais, deslizamento, a, b });
/** passou do instante `t` neste intervalo? */
const em = (t: number, t0: number, t1: number): boolean => t > t0 && t <= t1;
/** chama `f` a cada 5 ms (o ritmo dos fatos `contato`) dentro de [a, b] */
function cada5ms(t0: number, t1: number, a: number, b: number, f: (t: number) => void): void {
  for (let k = Math.ceil(Math.max(t0, a) / 0.005); k * 0.005 <= Math.min(t1, b); k++) if (k * 0.005 > t0) f(k * 0.005);
}
const suave = (x: number): number => x * x * (3 - 2 * x);
const RODA = 0.023;

/** Dois beys que se encontram em (0, 0) no instante tc e recuam. */
function duelo(t: number, lado: number, o: PoseDemo, tc: number): void {
  const s = lado === 0 ? -1 : 1, d = t < tc ? RODA + 0.12 * (tc - t) : RODA + 0.09 * (t - tc) * Math.exp(-(t - tc) * 3);
  o.x = s * d; o.z = (t < tc ? 0.04 * (tc - t) : -0.03 * (t - tc)) * s; o.h = 0; o.ativo = true;
}

function choque(id: string, titulo: string, mat: readonly [Material, Material], nivel: Nivel): Cena {
  return {
    id, titulo, duracao: 0.7, alvo: [0, 0], distancia: 0.19,
    quadros: [0.29, 0.305, 0.315, 0.33, 0.35, 0.38, 0.43, 0.55],
    pose: (t, lado, o) => duelo(t, lado, o, 0.3),
    eventos(t0, t1, emitir, y) {
      if (em(0.3, t0, t1)) emitir(evento('choque', 0.3, 0, y(0, 0) + 0.015, 0, [-1, 0, 0], 'bey-bey', mat, 0, 1), nivel);
    },
  };
}

const NIVEIS_T = [0.1, 0.45, 0.8, 1.15];
const niveis: Cena = {
  id: 'niveis', titulo: 'os 4 níveis (leve, médio, forte, fortíssimo): pico e 0,1 s depois', duracao: 1.4, alvo: [0, 0], distancia: 0.19,
  quadros: NIVEIS_T.flatMap((t) => [t + 0.012, t + 0.1]),
  pose(t, lado, o) { o.x = lado === 0 ? -RODA : RODA; o.z = 0; o.h = 0; o.ativo = true; void t; },
  eventos(t0, t1, emitir, y) {
    NIVEIS_T.forEach(
      (tc, i) => { if (em(tc, t0, t1)) emitir(evento('choque', tc, 0, y(0, 0) + 0.015, 0, [-1, 0, 0], 'bey-bey', MM, 0, 1), (i + 1) as Nivel); }
    );
  },
};

/** Parede: o bey vermelho bate na parede em ang 3,65 rad e raspa por ela. */
const ANG = 3.65, RP = 0.142;
const parede: Cena = {
  id: 'parede', titulo: 'parede: batida forte e raspão (roda × estádio)', duracao: 1.0, alvo: [Math.cos(ANG) * 0.12, Math.sin(ANG) * 0.12], distancia: 0.24,
  quadros: [0.29, 0.31, 0.33, 0.37, 0.45, 0.55, 0.7, 0.85],
  pose(t, lado, o) {
    o.h = 0; o.ativo = true;
    if (lado === 1) { o.x = 0.03; o.z = 0.03; return; }
    const r = t < 0.3 ? 0.04 + (RP - 0.04) * suave(t / 0.3) : RP, a = t < 0.3 ? ANG : ANG + (t - 0.3) * 1.6;
    o.x = Math.cos(a) * r; o.z = Math.sin(a) * r;
  },
  eventos(t0, t1, emitir, y) {
    const pt = (t: number): [number, number, number, readonly [number, number, number]] => {
      const a = t < 0.3 ? ANG : ANG + (t - 0.3) * 1.6, r = RP + RODA, x = Math.cos(a) * r, z = Math.sin(a) * r;
      return [x, y(Math.cos(a) * RP, Math.sin(a) * RP) + 0.017, z, [-Math.cos(a), 0.2, -Math.sin(a)]];
    };
    if (em(0.3, t0, t1)) { const [x, yy, z, n] = pt(0.3); emitir(evento('contato', 0.3, x, yy, z, n, 'roda-chao', ['metal', 'plastico'], 0, -1, 1), 3); }
    cada5ms(
      t0, t1, 0.31, 0.8, (t) => { const [x, yy, z, n] = pt(t); emitir(evento('contato', t, x, yy, z, n, 'roda-chao', ['metal', 'plastico'], 0, -1, 2.2), 1); }
    );
  },
};

export const CENAS: readonly Cena[] = [
  choque('choque-forte', 'choque forte, metal × metal', MM, 3),
  choque('choque-borracha', 'choque forte com borracha (L-Drago × Pegasus)', BM, 3),
  niveis, parede,
];
export { em, cada5ms, suave, RODA, MM };
