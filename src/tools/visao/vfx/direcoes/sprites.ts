// claude---(vfx-opus)
// Uma camada de partículas das direções na tela: InstancedBufferGeometry (um quadrado) + o shader de sprites-shader.ts.
// Escreve só as n vivas nos atributos (nada alocado por quadro). Duas camadas por direção: aditiva (luz: faísca,
// clarão, anel, rastro) e normal (matéria: poeira, borracha, fumaça, grafismo opaco).

import * as THREE from 'three';
import { CAMPOS, P, opacidade, tamanho } from './particulas.ts';
import type { Particulas } from './particulas.ts';
import { FRAGMENTO, VERTICE } from './sprites-shader.ts';

export class CamadaSprites {
  readonly malha: THREE.Mesh;
  private readonly pool: Particulas;
  private readonly geo: THREE.InstancedBufferGeometry;
  private readonly at: Record<'aPos' | 'aEixo' | 'aTam' | 'aCor' | 'aForma', THREE.InstancedBufferAttribute>;
  private readonly uPx = { value: 0.001 };

  constructor(pool: Particulas, aditiva: boolean, frente = false) {
    this.pool = pool;
    const n = pool.capacidade, geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    const novo = (k: number): THREE.InstancedBufferAttribute => {
      const x = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k);
      x.setUsage(THREE.DynamicDrawUsage);
      return x;
    };
    this.at = { aPos: novo(3), aEixo: novo(3), aTam: novo(2), aCor: novo(4), aForma: novo(4) };
    for (const [k, v] of Object.entries(this.at)) geo.setAttribute(k, v);
    geo.instanceCount = 0;
    this.geo = geo;
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERTICE, fragmentShader: FRAGMENTO, uniforms: { uPx: this.uPx },
      transparent: true, depthWrite: false, depthTest: !frente, side: THREE.DoubleSide,
      blending: aditiva ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.malha = new THREE.Mesh(geo, mat);
    this.malha.frustumCulled = false;
    this.malha.renderOrder = frente ? 30 : aditiva ? 22 : 16;
  }

  /** Copia o pool para a GPU. `px`: unidades de mundo por pixel a 1 m da câmera (2·tan(fov/2)/altura). */
  escrever(px: number): void {
    const p = this.pool, d = p.d, n = p.n, a = this.at;
    this.uPx.value = px;
    this.geo.instanceCount = n;
    this.malha.visible = n > 0;
    if (n === 0) return;
    const pos = a.aPos.array as Float32Array, eixo = a.aEixo.array as Float32Array, tam = a.aTam.array as Float32Array;
    const cor = a.aCor.array as Float32Array, fo = a.aForma.array as Float32Array;
    for (let i = 0; i < n; i++) {
      const o = i * CAMPOS, t = (d[o + P.idade] as number) / (d[o + P.vida] as number), forma = d[o + P.forma] as number;
      pos[i * 3] = d[o + P.x] as number; pos[i * 3 + 1] = d[o + P.y] as number; pos[i * 3 + 2] = d[o + P.z] as number;
      const comp = tamanho(d[o + P.tam0] as number, d[o + P.tam1] as number, t);
      if (forma === 1) { // risco: eixo = velocidade, comprimento cai junto com ela (a faísca freia e encurta)
        const vx = d[o + P.vx] as number, vy = d[o + P.vy] as number, vz = d[o + P.vz] as number;
        const v = Math.sqrt(vx * vx + vy * vy + vz * vz), s = v > 1e-6 ? comp / v : 0;
        eixo[i * 3] = vx * s; eixo[i * 3 + 1] = vy * s; eixo[i * 3 + 2] = vz * s;
      } else if (forma === 4) {
        eixo[i * 3] = (d[o + P.ex] as number) * comp; eixo[i * 3 + 1] = (d[o + P.ey] as number) * comp; eixo[i * 3 + 2] = (d[o + P.ez] as number) * comp;
      } else {
        eixo[i * 3] = d[o + P.ex] as number; eixo[i * 3 + 1] = d[o + P.ey] as number; eixo[i * 3 + 2] = d[o + P.ez] as number;
      }
      tam[i * 2] = comp; tam[i * 2 + 1] = d[o + P.larg] as number;
      let r = d[o + P.r] as number, g = d[o + P.g] as number, b = d[o + P.b] as number;
      // claude---(vfx-gemini-b) faíscas balísticas esfriam: azul e verde decaem mais rápido que vermelho
      if (forma === 1 && (d[o + P.grav] as number) > 0) {
        g *= Math.max(0, 1 - t * 0.8);
        b *= Math.max(0, 1 - t * 2.0);
      }
      cor[i * 4] = r; cor[i * 4 + 1] = g; cor[i * 4 + 2] = b;
      cor[i * 4 + 3] = (d[o + P.a] as number) * opacidade(d[o + P.curva] as number, t);
      // espessura do anel: a largura dividida pelo raio (fica fina enquanto abre)
      fo[i * 4] = forma; fo[i * 4 + 1] = d[o + P.dureza] as number;
      fo[i * 4 + 2] = forma === 2 ? Math.min(1, Math.max(0.02, (d[o + P.larg] as number) / Math.max(1e-6, comp))) : 0;
      fo[i * 4 + 3] = d[o + P.nucleo] as number;
    }
    for (const v of Object.values(a)) { v.clearUpdateRanges(); v.addUpdateRange(0, n * v.itemSize); v.needsUpdate = true; }
  }

  /** Para o aquecimento (aquecer.ts): uma instância desenhada com cor zero. */
  preparar(): void { this.geo.instanceCount = 1; this.malha.visible = true; }
}
