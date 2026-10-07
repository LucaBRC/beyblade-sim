// claude---(vfx-bonitos)
// O pool das folhas animadas: um Float32Array de tamanho fixo por folha, escrito pelas direções (puras) e lido pela
// camada do three (camada.ts), no mesmo esquema do poolDs3. Cheio: a nova toma o lugar da mais velha. Nada é alocado
// por quadro. O tempo é o relógio visual (para no hitstop: o golpe congela no quadro, como num mangá).

import { NOMES_FOLHA } from './catalogo.ts';
import type { NomeFolha } from './catalogo.ts';
import type { Cor3 } from '../receitas.ts';

export const CAMPOS_F = 15;
export const F = { x: 0, y: 1, z: 2, dx: 3, dy: 4, dz: 5, tam: 6, giro: 7, idade: 8, vida: 9, r: 10, g: 11, b: 12, tinta: 13, a: 14 } as const;

/** Um pedido de folha: posição, direção do golpe no mundo (zero = radial), tamanho (m), vida (s), cor e tinta (0..1). */
export interface PedidoFolha {
  readonly x: number; readonly y: number; readonly z: number;
  readonly dx?: number; readonly dy?: number; readonly dz?: number;
  readonly tam: number; readonly vida: number; readonly giro?: number;
  readonly cor?: Cor3; readonly tinta?: number; readonly a?: number;
}

export class LoteFolha {
  readonly d: Float32Array;
  readonly capacidade: number;
  n = 0;
  constructor(capacidade: number) { this.capacidade = capacidade; this.d = new Float32Array(capacidade * CAMPOS_F); }

  emitir(p: PedidoFolha): void {
    let i = this.n;
    if (this.n < this.capacidade) this.n++;
    else { // a mais velha (maior fração de vida) sai
      let maior = -1;
      for (let k = 0; k < this.n; k++) {
        const o = k * CAMPOS_F, t = (this.d[o + F.idade] as number) / (this.d[o + F.vida] as number);
        if (t > maior) { maior = t; i = k; }
      }
    }
    const d = this.d, o = i * CAMPOS_F, c = p.cor ?? [1, 1, 1];
    d[o + F.x] = p.x; d[o + F.y] = p.y; d[o + F.z] = p.z;
    d[o + F.dx] = p.dx ?? 0; d[o + F.dy] = p.dy ?? 0; d[o + F.dz] = p.dz ?? 0;
    d[o + F.tam] = p.tam; d[o + F.giro] = p.giro ?? 0; d[o + F.idade] = 0; d[o + F.vida] = Math.max(1e-3, p.vida);
    d[o + F.r] = c[0]; d[o + F.g] = c[1]; d[o + F.b] = c[2]; d[o + F.tinta] = p.tinta ?? 0; d[o + F.a] = p.a ?? 1;
  }

  /** Avança dt (s do relógio visual) e mata as vencidas (troca com a última). */
  atualizar(dt: number): void {
    const d = this.d;
    for (let i = 0; i < this.n;) {
      const o = i * CAMPOS_F, idade = (d[o + F.idade] as number) + dt;
      if (idade >= (d[o + F.vida] as number)) {
        this.n--;
        if (i !== this.n) d.copyWithin(o, this.n * CAMPOS_F, (this.n + 1) * CAMPOS_F);
        continue;
      }
      d[o + F.idade] = idade;
      i++;
    }
  }
}

export class PoolFolhas {
  readonly lotes: Record<NomeFolha, LoteFolha>;
  constructor(capacidade = 24) {
    this.lotes = Object.fromEntries(NOMES_FOLHA.map((n) => [n, new LoteFolha(capacidade)])) as Record<NomeFolha, LoteFolha>;
  }
  emitir(folha: NomeFolha, p: PedidoFolha): void { this.lotes[folha].emitir(p); }
  atualizar(dt: number): void { for (const n of NOMES_FOLHA) this.lotes[n].atualizar(dt); }
  limpar(): void { for (const n of NOMES_FOLHA) this.lotes[n].n = 0; }
  vivas(): number { let s = 0; for (const n of NOMES_FOLHA) s += this.lotes[n].n; return s; }
}

/** O pool único: as direções escrevem, a camada da tela (tela-direcoes.ts) lê. */
export const poolFolhas = new PoolFolhas();
