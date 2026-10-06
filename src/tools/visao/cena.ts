// claude---(ferramenta-visao)
// Objetos da visão de depuração: estádio pelo mapa de altura e rastro. O bey está em contorno-malha.ts.
// Só lê o estado do sim; nunca escreve nele.

import * as THREE from 'three';
import type { Grade } from '../../sim/chao-grade.ts';

/** claude---(leva-estadios-outros) cores 0xRRGGBB por zona; `interno` = raio (m) da face de dentro da parede (medirParede) */
export interface CoresZonas { readonly piso: number; readonly parede: number; readonly topo: number; readonly interno: number }

/** Malha do estádio amostrada a cada `salto` nós da grade, colorida pela altura.
 * claude---(pos-rodada) `semBase`: tira os triângulos com os três vértices na altura mínima (a grade em volta do estádio, onde
 * a mesa aparece). */
export function malhaEstadio(g: Grade, salto = 2, semBase = false, zonas?: CoresZonas): THREE.Mesh { // claude---(leva-estadios-outros) zonas
  const lado = Math.floor((g.n - 1) / salto) + 1;
  const pos = new Float32Array(lado * lado * 3);
  const cor = new Float32Array(lado * lado * 3);
  let hMax = 0, hMin = Infinity; // claude---(pos-rodada) hMin
  for (const h of g.alturas) { hMax = Math.max(hMax, h); hMin = Math.min(hMin, h); }
  for (let j = 0; j < lado; j++) {
    for (let i = 0; i < lado; i++) {
      const k = j * lado + i;
      const h = g.alturas[j * salto * g.n + i * salto] as number;
      pos.set([g.origem + i * salto * g.passo, h, g.origem + j * salto * g.passo], k * 3);
      const t = hMax > 0 ? h / hMax : 0;
      if (zonas) { // claude---(leva-estadios-outros) cor por zona (piso, parede, topo da parede), como o estádio da Arena
        const x = g.origem + i * salto * g.passo, z = g.origem + j * salto * g.passo, r = Math.hypot(x, z);
        const dentro = r < zonas.interno - 0.002;
        const c = new THREE.Color(dentro ? zonas.piso : t >= 0.98 ? zonas.topo : zonas.parede);
        if (dentro) c.multiplyScalar(1.15 - 0.35 * (r / zonas.interno)); // mais claro no centro
        cor.set([c.r, c.g, c.b], k * 3);
      } else cor.set([0.25 + 0.5 * t, 0.3 + 0.4 * t, 0.45 + 0.3 * t], k * 3);
    }
  }
  const indices: number[] = [];
  for (let j = 0; j < lado - 1; j++) {
    for (let i = 0; i < lado - 1; i++) {
      const a = j * lado + i;
      const base = (k: number): boolean => semBase && (pos[k * 3 + 1] as number) <= Math.fround(hMin); // claude---(pos-rodada)
      if (!(base(a) && base(a + lado) && base(a + 1))) indices.push(a, a + lado, a + 1);
      if (!(base(a + 1) && base(a + lado) && base(a + lado + 1))) indices.push(a + 1, a + lado, a + lado + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
}

/** Rastro circular de pontos (fundo da ponta). */
export class Rastro {
  readonly linha: THREE.Line;
  private readonly pos: Float32Array;
  private readonly maximo: number;
  private quantos = 0;

  constructor(maximo = 4000, cor = 0xff5533) { // claude---(visao-batalha) cor por bey
    this.maximo = maximo;
    this.pos = new Float32Array(maximo * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.linha = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: cor }));
    this.linha.frustumCulled = false;
  }

  adicionar(x: number, y: number, z: number): void {
    if (this.quantos === this.maximo) {
      this.pos.copyWithin(0, 3);
      this.quantos--;
    }
    this.pos.set([x, y + 0.0003, z], this.quantos * 3);
    this.quantos++;
    const attr = this.linha.geometry.getAttribute('position') as THREE.BufferAttribute;
    attr.needsUpdate = true;
    this.linha.geometry.setDrawRange(0, this.quantos);
  }

  limpar(): void {
    this.quantos = 0;
    this.linha.geometry.setDrawRange(0, 0);
  }
}
