// claude---(vfx-opus)
// Rastro de giro em fita: os últimos pontos do caminho de um bey viram uma tira deitada (largura no plano horizontal,
// perpendicular ao movimento). A opacidade cai com a idade do ponto e é proporcional à VELOCIDADE do bey: parado, não
// há rastro (nada de brilho constante). Mistura aditiva (luz, anime) ou normal (marca no piso, tinta, grafismo).

import * as THREE from 'three';
import type { Cor3 } from '../receitas.ts';

export interface EstiloFita {
  readonly aditiva: boolean;
  /** largura na cabeça e na cauda, m */
  readonly largura: number; readonly cauda: number;
  /** quanto tempo um ponto dura, s */
  readonly vida: number;
  /** velocidade (m/s) em que a fita fica com opacidade cheia; abaixo, proporcional */
  readonly vCheia: number;
  /** opacidade máxima e expoente da queda com a idade (1 linear, 2 some mais cedo) */
  readonly alfa: number; readonly queda: number;
  /** altura acima do ponto dado, m (a marca no piso fica colada nele) */
  readonly sobe: number;
  /** cor própria (null = a do bey) e brilho (> 1 alimenta o bloom) */
  readonly cor: Cor3 | null; readonly brilho: number;
}

const MAX = 128;

export class Fita {
  readonly malha: THREE.Mesh;
  estilo: EstiloFita | null = null;
  private readonly pts = new Float32Array(MAX * 5); // x y z t v
  private n = 0;
  private readonly pos = new Float32Array(MAX * 2 * 3);
  private readonly cor = new Float32Array(MAX * 2 * 4);
  private readonly geo = new THREE.BufferGeometry();
  private readonly corBey: Cor3;
  private readonly aditivo: THREE.MeshBasicMaterial;
  private readonly normal: THREE.MeshBasicMaterial;

  constructor(corBey: Cor3) {
    this.corBey = corBey;
    const p = new THREE.BufferAttribute(this.pos, 3), c = new THREE.BufferAttribute(this.cor, 4);
    p.setUsage(THREE.DynamicDrawUsage); c.setUsage(THREE.DynamicDrawUsage);
    this.geo.setAttribute('position', p); this.geo.setAttribute('color', c);
    const idx: number[] = [];
    for (let i = 0; i < MAX - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    this.geo.setIndex(idx);
    const base = { vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false } as const;
    this.aditivo = new THREE.MeshBasicMaterial({ ...base, blending: THREE.AdditiveBlending });
    this.normal = new THREE.MeshBasicMaterial({ ...base, blending: THREE.NormalBlending });
    this.malha = new THREE.Mesh(this.geo, this.aditivo);
    this.malha.frustumCulled = false;
    this.malha.renderOrder = 14;
  }

  limpar(): void { this.n = 0; this.geo.setDrawRange(0, 0); this.malha.visible = false; }

  /** Novo ponto do caminho no tempo t (s do render); v = velocidade horizontal, m/s. Pontos a menos de 1 mm se fundem. */
  adicionar(x: number, y: number, z: number, t: number, v: number): void {
    const p = this.pts;
    if (this.n > 0) {
      const o = (this.n - 1) * 5, dx = x - (p[o] as number), dz = z - (p[o + 2] as number);
      if (dx * dx + dz * dz < 1e-6) { p[o + 1] = y; p[o + 3] = t; p[o + 4] = v; return; }
    }
    if (this.n === MAX) { p.copyWithin(0, 5); this.n--; }
    const o = this.n * 5;
    p[o] = x; p[o + 1] = y; p[o + 2] = z; p[o + 3] = t; p[o + 4] = v;
    this.n++;
  }

  /** Monta a tira no tempo `agora`. */
  escrever(agora: number): void {
    const e = this.estilo, p = this.pts;
    let ini = 0;
    while (ini < this.n && e && agora - (p[ini * 5 + 3] as number) > e.vida) ini++;
    if (!e || this.n - ini < 2) { this.geo.setDrawRange(0, 0); this.malha.visible = false; return; }
    this.malha.material = e.aditiva ? this.aditivo : this.normal;
    const c = e.cor ?? this.corBey, k = this.n - ini;
    for (let j = 0; j < k; j++) {
      const i = ini + j, o = i * 5;
      const a = Math.max(0, i - 1) * 5, b = Math.min(this.n - 1, i + 1) * 5;
      let dx = (p[b] as number) - (p[a] as number), dz = (p[b + 2] as number) - (p[a + 2] as number);
      const l = Math.sqrt(dx * dx + dz * dz) || 1;
      dx /= l; dz /= l;
      const idade = Math.min(1, (agora - (p[o + 3] as number)) / e.vida), u = j / (k - 1);
      const w = (e.cauda + (e.largura - e.cauda) * u) * 0.5;
      const al = e.alfa * Math.pow(1 - idade, e.queda) * Math.min(1, (p[o + 4] as number) / e.vCheia);
      const y = (p[o + 1] as number) + e.sobe;
      for (let s = 0; s < 2; s++) {
        const q = (j * 2 + s) * 3, sg = s === 0 ? 1 : -1;
        this.pos[q] = (p[o] as number) - dz * w * sg; this.pos[q + 1] = y; this.pos[q + 2] = (p[o + 2] as number) + dx * w * sg;
        const r = (j * 2 + s) * 4;
        this.cor[r] = c[0] * e.brilho; this.cor[r + 1] = c[1] * e.brilho; this.cor[r + 2] = c[2] * e.brilho; this.cor[r + 3] = al;
      }
    }
    for (const at of [this.geo.getAttribute('position'), this.geo.getAttribute('color')] as THREE.BufferAttribute[]) {
      at.clearUpdateRanges(); at.addUpdateRange(0, k * 2 * at.itemSize); at.needsUpdate = true;
    }
    this.geo.setDrawRange(0, (k - 1) * 6);
    this.malha.visible = true;
  }

  /** Para o aquecimento: os dois materiais (dois programas) desenhados uma vez com uma tira vazia. */
  materiais(): THREE.Material[] { return [this.aditivo, this.normal]; }
}
