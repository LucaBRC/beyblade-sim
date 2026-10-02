// claude---(ferramenta-visao)
// Objetos da visão de depuração: estádio pelo mapa de altura, bey em cilindros, eixo, contato e rastro.
// Só lê o estado do sim; nunca escreve nele.

import * as THREE from 'three';
import type { BeySpec } from '../../sim/bey-spec.ts';
import type { Grade } from '../../sim/chao-grade.ts';

/** Malha do estádio amostrada a cada `salto` nós da grade, colorida pela altura. */
export function malhaEstadio(g: Grade, salto = 2): THREE.Mesh {
  const lado = Math.floor((g.n - 1) / salto) + 1;
  const pos = new Float32Array(lado * lado * 3);
  const cor = new Float32Array(lado * lado * 3);
  let hMax = 0;
  for (const h of g.alturas) hMax = Math.max(hMax, h);
  for (let j = 0; j < lado; j++) {
    for (let i = 0; i < lado; i++) {
      const k = j * lado + i;
      const h = g.alturas[j * salto * g.n + i * salto] as number;
      pos.set([g.origem + i * salto * g.passo, h, g.origem + j * salto * g.passo], k * 3);
      const t = hMax > 0 ? h / hMax : 0;
      cor.set([0.25 + 0.5 * t, 0.3 + 0.4 * t, 0.45 + 0.3 * t], k * 3);
    }
  }
  const indices: number[] = [];
  for (let j = 0; j < lado - 1; j++) {
    for (let i = 0; i < lado - 1; i++) {
      const a = j * lado + i;
      indices.push(a, a + lado, a + 1, a + 1, a + lado, a + lado + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
}

/** Bey em cilindros, com a origem no centro de massa e o eixo em +Y (como o corpo do sim). */
export function grupoBey(spec: BeySpec, cor: number): THREE.Group {
  const g = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: cor, metalness: 0.6, roughness: 0.35 });
  const cilindro = (raio: number, base: number, topo: number, raioBaixo = raio) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(raio, raioBaixo, topo - base, 32), material);
    m.position.y = (base + topo) / 2 - spec.l;
    g.add(m);
  };
  const { roda, ponta } = spec;
  cilindro(0.006, 0.002, roda.alturaBase, Math.max(ponta.raio, 0.001)); // ponta
  cilindro(0.011, roda.alturaBase - 0.004, roda.alturaBase); // track
  cilindro(roda.raio, roda.alturaBase, roda.alturaBase + 0.0075); // roda de metal
  cilindro(0.019, roda.alturaBase + 0.0075, roda.alturaBase + 0.0115); // clear wheel e face
  const faixa = new THREE.Mesh(
    new THREE.BoxGeometry(roda.raio * 2.02, 0.0012, 0.004),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  faixa.position.y = roda.alturaBase + 0.0078 - spec.l;
  g.add(faixa);
  const eixo = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -spec.l, 0), new THREE.Vector3(0, 0.06, 0)]),
    new THREE.LineBasicMaterial({ color: 0xffdd33 }),
  );
  g.add(eixo);
  return g;
}

/** Rastro circular de pontos (fundo da ponta). */
export class Rastro {
  readonly linha: THREE.Line;
  private readonly pos: Float32Array;
  private readonly maximo: number;
  private quantos = 0;

  constructor(maximo = 4000) {
    this.maximo = maximo;
    this.pos = new Float32Array(maximo * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.linha = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xff5533 }));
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
