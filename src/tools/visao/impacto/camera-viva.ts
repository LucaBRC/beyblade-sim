// claude---(impacto-arena)
// Câmera viva, como a do beyblade-arena (arena.ts:1638-1789), convertida pela escala do estádio (R = raio de saída;
// o arena tem R = 1). Puro: sem three. Tudo com suavização exponencial por segundo (1 − e^(−k·dt)): nada pula e o
// resultado não depende da taxa de quadros.
//   Órbita lenta (0,09 rad/s, uma volta a cada ~70 s) e balanço de altura (±0,08 R, sen 0,35 t).
//   Alvo = meio dos beys visíveis a 55% do caminho do centro (seguir 1:1 não ganha nada e desalinha o clarão).
//   Raio = (1,62 R + 0,5 · maior distância entre beys) · (1 − 0,12 · soco): abre quando eles se afastam (o arena usa
//   0,34; aqui quem sai voa por cima da parede até a mesa e ficava na borda de cima da tela, sob o HUD).
//   Altura com piso: nunca abaixo de foco + (raio + 0,45 R) · 0,5, ou seja elevação de ~26° no mínimo.
//   Entrada da rodada: começa 35% mais aberta e o mesmo ease vira um avanço.

import { SOCO } from './abalo.ts';

export interface Ponto3 { x: number; y: number; z: number }

export const VIVA = {
  orbita: 0.09, balanco: 0.08, balancoW: 0.35, seguir: 0.55, focoK: 3.5,
  raioBase: 1.62, raioDist: 0.5, raioK: 2.2, alturaBase: 1.62, alturaK: 4, folga: 0.45, pisoTan: 0.5,
  entrada: 1.35, fovK: 9,
  /** com um bey saindo (fora do estádio, voando para a mesa), segue mais: o arco dele não some sob o HUD de cima */
  seguirSaida: 0.8, focoSaida: 6,
} as const;
/** o alvo de antes (palco-batalha.ts): o centro do estádio, 2 cm acima */
export const CENTRO: Readonly<Ponto3> = { x: 0, y: 0.02, z: 0 };

const ease = (k: number, dt: number): number => 1 - Math.exp(-k * dt);

/** Alvo do enquadramento: o meio dos beys a 55% do caminho a partir do centro. Sem bey, o centro. */
export function alvoDoFoco(beys: readonly Ponto3[], seguir: number = VIVA.seguir): Ponto3 {
  if (beys.length === 0) return { ...CENTRO };
  let x = 0, y = 0, z = 0;
  for (const b of beys) { x += b.x; y += b.y; z += b.z; }
  const n = beys.length;
  return { x: (x / n) * seguir, y: CENTRO.y + (y / n - CENTRO.y) * seguir, z: (z / n) * seguir };
}

/** Maior distância horizontal entre dois beys, m. */
export function espalhamento(beys: readonly Ponto3[]): number {
  let d = 0;
  for (let i = 0; i < beys.length; i++) {
    for (let k = i + 1; k < beys.length; k++) d = Math.max(d, Math.hypot(beys[i]!.x - beys[k]!.x, beys[i]!.z - beys[k]!.z));
  }
  return d;
}

/** Tela estreita (retrato) abre a câmera para os beys não saírem pelos lados (arena.ts:1716). */
export const estreito = (aspecto: number): number => (aspecto < 1.6 ? 1.6 / Math.max(aspecto, 0.62) : 1);

export class CameraViva {
  angulo = 0;
  raio = 0;
  altura = 0;
  fov: number;
  readonly foco: Ponto3 = { ...CENTRO };
  /** posição calculada no último passo */
  readonly pos: Ponto3 = { x: 0, y: 0, z: 0 };
  readonly fovBase: number;
  private t = 0;

  constructor(fovBase = 45) { this.fovBase = fovBase; this.fov = fovBase; }

  /** Começo da rodada: centro, 35% mais aberta, de frente (o lado +z, como o enquadramento de antes). */
  entrar(R: number, aspecto = 16 / 9): void {
    this.angulo = 0; this.t = 0;
    Object.assign(this.foco, CENTRO);
    this.raio = VIVA.raioBase * R * estreito(aspecto) * VIVA.entrada;
    this.altura = this.alturaAlvo(R);
    this.fov = this.fovBase;
    this.posicionar();
  }

  /** Continua de onde a câmera está (o dono soltou o mouse, ou o look acabou de ligar): o ângulo dele fica. */
  retomar(pos: Readonly<Ponto3>, alvo: Readonly<Ponto3>, fov: number): void {
    Object.assign(this.foco, alvo);
    this.angulo = Math.atan2(pos.x - alvo.x, pos.z - alvo.z);
    this.raio = Math.max(1e-3, Math.hypot(pos.x - alvo.x, pos.z - alvo.z));
    this.altura = pos.y;
    this.fov = fov;
    this.posicionar();
  }

  /** Um quadro. `dt` s de parede (0 = parada); `soco` 0..1 (abalo.ts). */
  passo(dt: number, R: number, beys: readonly Ponto3[], soco: number, aspecto = 16 / 9, saindo = false): void {
    this.t += dt;
    this.angulo += VIVA.orbita * dt;
    const a = alvoDoFoco(beys, saindo ? VIVA.seguirSaida : VIVA.seguir), kf = ease(saindo ? VIVA.focoSaida : VIVA.focoK, dt);
    this.foco.x += (a.x - this.foco.x) * kf; this.foco.y += (a.y - this.foco.y) * kf; this.foco.z += (a.z - this.foco.z) * kf;
    const raioAlvo = (VIVA.raioBase * R + VIVA.raioDist * espalhamento(beys)) * estreito(aspecto) * (1 - SOCO.raio * soco);
    this.raio += (raioAlvo - this.raio) * ease(VIVA.raioK, dt);
    this.altura += (this.alturaAlvo(R) - this.altura) * ease(VIVA.alturaK, dt);
    this.fov += (this.fovBase - SOCO.fov * soco - this.fov) * ease(VIVA.fovK, dt);
    this.posicionar();
  }

  /** Altura com balanço e o piso de elevação (~26°). */
  private alturaAlvo(R: number): number {
    const balanco = Math.sin(this.t * VIVA.balancoW) * VIVA.balanco * R;
    return Math.max(VIVA.alturaBase * R + balanco, this.foco.y + (this.raio + VIVA.folga * R) * VIVA.pisoTan);
  }

  private posicionar(): void {
    this.pos.x = this.foco.x + Math.sin(this.angulo) * this.raio;
    this.pos.y = this.altura;
    this.pos.z = this.foco.z + Math.cos(this.angulo) * this.raio;
  }
}
