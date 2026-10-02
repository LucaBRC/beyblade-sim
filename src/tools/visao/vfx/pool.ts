// claude---(vfx)
// Pool de partículas em Float32Array de tamanho fixo (puro, sem three): nada é alocado depois do construtor.
// Cheio: a nova toma o lugar da que tem menos vida restante (teto duro; o buffer nunca cresce).
// A idade corre no tempo do render (congela no hitstop, fica lenta em câmera lenta).

export const CAMPOS = 20;
export const C = {
  x: 0, y: 1, z: 2, vx: 3, vy: 4, vz: 5, idade: 6, vida: 7, tam0: 8, tam1: 9, r: 10, g: 11, b: 12,
  arrasto: 13, grav: 14, nx: 15, ny: 16, nz: 17, quica: 18,
} as const;

/** Molde reutilizável: quem emite preenche e chama `pool.emitir(molde)`; nada é alocado por partícula. */
export interface Molde {
  x: number; y: number; z: number; vx: number; vy: number; vz: number; vida: number; tam0: number; tam1: number;
  r: number; g: number; b: number; arrasto: number; grav: number; nx: number; ny: number; nz: number; quica: number;
}

export const novoMolde = (): Molde => ({
  x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, vida: 0.2, tam0: 0.001, tam1: 0, r: 1, g: 1, b: 1,
  arrasto: 0, grav: 0, nx: 0, ny: 1, nz: 0, quica: 0,
});

export type Altura = (x: number, z: number) => number;

export class Pool {
  readonly capacidade: number;
  readonly d: Float32Array;
  /** teto vivo (preset de qualidade), <= capacidade */
  teto: number;
  n = 0;

  constructor(capacidade: number) {
    this.capacidade = capacidade;
    this.teto = capacidade;
    this.d = new Float32Array(capacidade * CAMPOS);
  }

  definirTeto(t: number): void {
    this.teto = Math.min(this.capacidade, Math.max(0, Math.floor(t)));
    if (this.n > this.teto) this.n = this.teto;
  }

  limpar(): void { this.n = 0; }

  private maisVelha(): number {
    let pior = 0, menor = Infinity;
    for (let i = 0; i < this.n; i++) {
      const o = i * CAMPOS;
      const resta = (this.d[o + C.vida] as number) - (this.d[o + C.idade] as number);
      if (resta < menor) { menor = resta; pior = i; }
    }
    return pior;
  }

  emitir(m: Molde): void {
    if (this.teto === 0) return;
    const i = this.n < this.teto ? this.n++ : this.maisVelha();
    const d = this.d, o = i * CAMPOS;
    d[o + C.x] = m.x; d[o + C.y] = m.y; d[o + C.z] = m.z;
    d[o + C.vx] = m.vx; d[o + C.vy] = m.vy; d[o + C.vz] = m.vz;
    d[o + C.idade] = 0; d[o + C.vida] = m.vida; d[o + C.tam0] = m.tam0; d[o + C.tam1] = m.tam1;
    d[o + C.r] = m.r; d[o + C.g] = m.g; d[o + C.b] = m.b;
    d[o + C.arrasto] = m.arrasto; d[o + C.grav] = m.grav;
    d[o + C.nx] = m.nx; d[o + C.ny] = m.ny; d[o + C.nz] = m.nz; d[o + C.quica] = m.quica;
  }

  /** Avança `dt` (s do render), mata as vencidas (troca com a última) e quica as que têm `quica` no chão. */
  atualizar(dt: number, altura?: Altura): void {
    const d = this.d;
    for (let i = 0; i < this.n; ) {
      const o = i * CAMPOS;
      const idade = (d[o + C.idade] as number) + dt;
      if (idade >= (d[o + C.vida] as number)) {
        const u = --this.n * CAMPOS;
        if (u !== o) d.copyWithin(o, u, u + CAMPOS);
        continue;
      }
      d[o + C.idade] = idade;
      const k = Math.max(0, 1 - (d[o + C.arrasto] as number) * dt);
      const vx = (d[o + C.vx] as number) * k, vz = (d[o + C.vz] as number) * k;
      const vy = (d[o + C.vy] as number) * k - (d[o + C.grav] as number) * dt;
      d[o + C.vx] = vx; d[o + C.vy] = vy; d[o + C.vz] = vz;
      const x = (d[o + C.x] as number) + vx * dt, z = (d[o + C.z] as number) + vz * dt;
      let y = (d[o + C.y] as number) + vy * dt;
      const q = d[o + C.quica] as number;
      if (altura && q > 0) {
        const h = altura(x, z);
        if (y < h) { y = h; d[o + C.vy] = -vy * q; d[o + C.vx] = vx * 0.8; d[o + C.vz] = vz * 0.8; }
      }
      d[o + C.x] = x; d[o + C.y] = y; d[o + C.z] = z;
      i++;
    }
  }
}
