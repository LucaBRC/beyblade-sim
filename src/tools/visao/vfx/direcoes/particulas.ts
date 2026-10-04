// claude---(vfx-opus)
// Partículas das direções de arte (A anime, B transmissão, C grafismo): pool em Float32Array de tamanho fixo, puro
// (sem three, testado sem tela). Diferente do pool.ts antigo, cada partícula diz a FORMA com que é desenhada (sprites.ts)
// e a CURVA de opacidade; o tamanho anda de tam0 a tam1 com saída suave (anel que abre rápido e assenta).

export const FORMA = { disco: 0, risco: 1, anel: 2, estrela: 3, lasca: 4, crescente: 5, nucleo: 6 /* claude---(vfx-astra) */ } as const;
export type Forma = (typeof FORMA)[keyof typeof FORMA];
/** linear: some aos poucos · estalo: cai rápido ((1−t)³) · fumaca: entra e sai suave · cel: cheia até 75% e corta */
export const CURVA = { linear: 0, estalo: 1, fumaca: 2, cel: 3 } as const;

export const CAMPOS = 25;
export const P = {
  x: 0, y: 1, z: 2, vx: 3, vy: 4, vz: 5, idade: 6, vida: 7, tam0: 8, tam1: 9, larg: 10, r: 11, g: 12, b: 13, a: 14,
  ex: 15, ey: 16, ez: 17, forma: 18, dureza: 19, arrasto: 20, grav: 21, curva: 22, quica: 23, nucleo: 24,
} as const;

/** Molde reaproveitado: quem emite preenche e chama `emitir`; nada é alocado por partícula. */
export interface MoldeP {
  x: number; y: number; z: number; vx: number; vy: number; vz: number; vida: number; tam0: number; tam1: number; larg: number;
  r: number; g: number; b: number; a: number; ex: number; ey: number; ez: number;
  forma: Forma; dureza: number; arrasto: number; grav: number; curva: number; quica: number;
  /** 0..1: quanto o miolo da forma vira branco (o "núcleo quente" da faísca e do clarão) */
  nucleo: number;
}

export const moldeVazio = (): MoldeP => ({
  x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, vida: 0.2, tam0: 0.001, tam1: 0.001, larg: 0.001, r: 1, g: 1, b: 1, a: 1,
  ex: 0, ey: 1, ez: 0, forma: FORMA.disco, dureza: 0, arrasto: 0, grav: 0, curva: CURVA.linear, quica: 0, nucleo: 0,
});

/** Opacidade relativa na fração de vida t (0..1). */
export function opacidade(curva: number, t: number): number {
  if (curva === CURVA.estalo) return (1 - t) * (1 - t) * (1 - t);
  if (curva === CURVA.fumaca) return Math.min(1, t / 0.15) * (1 - t) * (1 - t);
  if (curva === CURVA.cel) return t < 0.75 ? 1 : (1 - t) / 0.25;
  return 1 - t;
}

/** Tamanho na fração t: abre rápido e assenta (1 − (1 − t)²). */
export const tamanho = (t0: number, t1: number, t: number): number => t0 + (t1 - t0) * (1 - (1 - t) * (1 - t));

export class Particulas {
  readonly capacidade: number;
  readonly d: Float32Array;
  teto: number;
  n = 0;

  constructor(capacidade: number) {
    this.capacidade = capacidade;
    this.teto = capacidade;
    this.d = new Float32Array(capacidade * CAMPOS);
  }

  limpar(): void { this.n = 0; }

  /** Cheio: a nova toma o lugar da que tem menos vida restante (o buffer nunca cresce). */
  emitir(m: MoldeP): void {
    if (this.teto <= 0) return;
    let i = this.n;
    if (this.n < this.teto) this.n++;
    else {
      let menor = Infinity;
      for (let k = 0; k < this.n; k++) {
        const o = k * CAMPOS, resta = (this.d[o + P.vida] as number) - (this.d[o + P.idade] as number);
        if (resta < menor) { menor = resta; i = k; }
      }
    }
    const d = this.d, o = i * CAMPOS;
    d[o + P.x] = m.x; d[o + P.y] = m.y; d[o + P.z] = m.z; d[o + P.vx] = m.vx; d[o + P.vy] = m.vy; d[o + P.vz] = m.vz;
    d[o + P.idade] = 0; d[o + P.vida] = m.vida; d[o + P.tam0] = m.tam0; d[o + P.tam1] = m.tam1; d[o + P.larg] = m.larg;
    d[o + P.r] = m.r; d[o + P.g] = m.g; d[o + P.b] = m.b; d[o + P.a] = m.a;
    d[o + P.ex] = m.ex; d[o + P.ey] = m.ey; d[o + P.ez] = m.ez; d[o + P.forma] = m.forma; d[o + P.dureza] = m.dureza;
    d[o + P.arrasto] = m.arrasto; d[o + P.grav] = m.grav; d[o + P.curva] = m.curva; d[o + P.quica] = m.quica; d[o + P.nucleo] = m.nucleo;
  }

  /** Avança dt (s do render): mata as vencidas (troca com a última), arrasto, gravidade e quique no chão. */
  atualizar(dt: number, altura?: (x: number, z: number) => number): void {
    const d = this.d;
    for (let i = 0; i < this.n;) {
      const o = i * CAMPOS, idade = (d[o + P.idade] as number) + dt;
      if (idade >= (d[o + P.vida] as number)) {
        const u = --this.n * CAMPOS;
        if (u !== o) d.copyWithin(o, u, u + CAMPOS);
        continue;
      }
      d[o + P.idade] = idade;
      const k = Math.max(0, 1 - (d[o + P.arrasto] as number) * dt);
      const vx = (d[o + P.vx] as number) * k, vz = (d[o + P.vz] as number) * k;
      const vy = (d[o + P.vy] as number) * k - (d[o + P.grav] as number) * dt;
      d[o + P.vx] = vx; d[o + P.vy] = vy; d[o + P.vz] = vz;
      const x = (d[o + P.x] as number) + vx * dt, z = (d[o + P.z] as number) + vz * dt;
      let y = (d[o + P.y] as number) + vy * dt;
      const q = d[o + P.quica] as number;
      if (altura && q > 0) {
        const h = altura(x, z);
        if (y < h) { y = h; d[o + P.vy] = -vy * q; d[o + P.vx] = vx * 0.7; d[o + P.vz] = vz * 0.7; }
      }
      d[o + P.x] = x; d[o + P.y] = y; d[o + P.z] = z;
      i++;
    }
  }
}
