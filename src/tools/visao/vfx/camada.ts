// claude---(vfx)
// Uma camada de partículas na tela: um InstancedMesh por pool, matriz e cor escritas direto nos buffers
// (nada de objeto novo por quadro). A cor das camadas aditivas some com a idade (o preto some no aditivo);
// a fumaça, com mistura normal, murcha no fim. Só o desenho: a simulação das partículas é do pool.

import * as THREE from 'three';
import { C, CAMPOS } from './pool.ts';
import type { Pool } from './pool.ts';

/** faísca = risco esticado na velocidade; esfera = bola (flash, fumaça); anel = disco orientado pela normal */
export type Modo = 'faisca' | 'esfera' | 'anel';
const LARGURA_FAISCA = 0.0007;

export class CamadaInstanciada {
  readonly malha: THREE.InstancedMesh;
  private readonly pool: Pool;
  private readonly modo: Modo;
  private readonly aditiva: boolean;

  constructor(pool: Pool, geometria: THREE.BufferGeometry, material: THREE.Material, modo: Modo, aditiva: boolean) {
    this.pool = pool;
    this.modo = modo;
    this.aditiva = aditiva;
    this.malha = new THREE.InstancedMesh(geometria, material, pool.capacidade);
    this.malha.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.malha.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(pool.capacidade * 3), 3);
    this.malha.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.malha.frustumCulled = false;
    this.malha.renderOrder = aditiva ? 20 : 15;
    this.malha.count = 0;
  }

  /** Copia o pool para os buffers da GPU. */
  escrever(): void {
    const { pool, malha } = this, d = pool.d, n = pool.n;
    malha.count = n;
    malha.visible = n > 0;
    if (n === 0) return;
    const mat = malha.instanceMatrix.array as Float32Array, cor = (malha.instanceColor as THREE.InstancedBufferAttribute).array as Float32Array;
    for (let i = 0; i < n; i++) {
      const o = i * CAMPOS, t = (d[o + C.idade] as number) / (d[o + C.vida] as number);
      let tam = (d[o + C.tam0] as number) + ((d[o + C.tam1] as number) - (d[o + C.tam0] as number)) * t;
      const f = this.aditiva ? 1 - t : 1;
      if (!this.aditiva && t > 0.6) tam *= (1 - t) / 0.4;
      // claude---(vfx-gemini)
      let fR = f, fG = f, fB = f;
      if (this.aditiva && this.modo === 'faisca' && (d[o + C.grav] as number) > 0) {
        fB *= Math.max(0, 1 - t * 2.0); // Azul some na primeira metade
        fG *= Math.max(0, 1 - t * 0.8); // Verde cai mais rápido que vermelho
      }
      cor[i * 3] = (d[o + C.r] as number) * fR; cor[i * 3 + 1] = (d[o + C.g] as number) * fG; cor[i * 3 + 2] = (d[o + C.b] as number) * fB;
      const k = i * 16;
      mat[k + 12] = d[o + C.x] as number; mat[k + 13] = d[o + C.y] as number; mat[k + 14] = d[o + C.z] as number; mat[k + 15] = 1;
      mat[k + 3] = mat[k + 7] = mat[k + 11] = 0;
      if (this.modo === 'esfera') {
        mat.fill(0, k, k + 3); mat.fill(0, k + 4, k + 7); mat.fill(0, k + 8, k + 11);
        mat[k] = mat[k + 5] = mat[k + 10] = tam;
      } else if (this.modo === 'faisca') {
        const vx = d[o + C.vx] as number, vy = d[o + C.vy] as number, vz = d[o + C.vz] as number, v = Math.sqrt(vx * vx + vy * vy + vz * vz);
        this.base(mat, k, v > 1e-9 ? vx / v : 1, v > 1e-9 ? vy / v : 0, v > 1e-9 ? vz / v : 0, tam, LARGURA_FAISCA, false);
      } else {
        this.base(mat, k, d[o + C.nx] as number, d[o + C.ny] as number, d[o + C.nz] as number, tam, tam, true);
      }
    }
    // claude---(vfx-desempenho) sobe só as n vivas, não a capacidade inteira (6000 faíscas = 456 KB por quadro antes)
    const im = malha.instanceMatrix, ic = malha.instanceColor as THREE.InstancedBufferAttribute;
    im.clearUpdateRanges(); im.addUpdateRange(0, n * 16); im.needsUpdate = true;
    ic.clearUpdateRanges(); ic.addUpdateRange(0, n * 3); ic.needsUpdate = true;
  }

  /**
   * Base ortonormal com o eixo `e` = (x,y,z): faísca usa e como eixo X (comprimento `a`), anel usa e como eixo Z (normal).
   * Largura `b` nos outros dois eixos (anel: escala uniforme `a`).
   */
  private base(m: Float32Array, k: number, x: number, y: number, z: number, a: number, b: number, anel: boolean): void {
    const hx = Math.abs(y) < 0.99 ? 0 : 1, hy = hx === 0 ? 1 : 0;
    let px = hy * z, py = -hx * z, pz = hx * y - hy * x; // h × e
    const l = Math.sqrt(px * px + py * py + pz * pz) || 1;
    px /= l; py /= l; pz /= l;
    const qx = y * pz - z * py, qy = z * px - x * pz, qz = x * py - y * px; // e × p
    if (anel) {
      m[k] = px * a; m[k + 1] = py * a; m[k + 2] = pz * a;
      m[k + 4] = qx * a; m[k + 5] = qy * a; m[k + 6] = qz * a;
      m[k + 8] = x * a; m[k + 9] = y * a; m[k + 10] = z * a;
    } else {
      m[k] = x * a; m[k + 1] = y * a; m[k + 2] = z * a;
      m[k + 4] = px * b; m[k + 5] = py * b; m[k + 6] = pz * b;
      m[k + 8] = qx * b; m[k + 9] = qy * b; m[k + 10] = qz * b;
    }
  }
}
