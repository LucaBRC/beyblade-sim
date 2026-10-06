// claude---(impacto-arena)
// O lado do three das ondas e das poças (ondas.ts): um quadrado deitado por marca, com a textura pintada uma vez num
// canvas (como shockwave.ts e clashPool.ts do arena). A onda é uma faixa estreita (luz é ONDE ela está, não quanto
// tem); a poça é um disco cheio com cauda longa. Sem bloom. As malhas ficam na cena desde a carga (o aquecimento
// compila e desenha o programa delas: vfx/aquecer.ts) e só aparecem com uma marca viva.

import * as THREE from 'three';
import { CAPACIDADE } from './ondas.ts';
import type { Ondas } from './ondas.ts';

/** Onde a frente fica na textura (fração do raio): o quadrado tem raio 1 / FRENTE para a frente cair no raio pedido. */
const FRENTE = 0.965;

function textura(paradas: readonly (readonly [number, number])[]): THREE.CanvasTexture {
  const n = 256, c = document.createElement('canvas');
  c.width = c.height = n;
  const g2 = c.getContext('2d');
  if (g2) {
    const g = g2.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    for (const [p, a] of paradas) g.addColorStop(p, `rgba(255,255,255,${a})`);
    g2.fillStyle = g;
    g2.fillRect(0, 0, n, n);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** onda: a frente perto da borda, esteira curta por dentro, sem contorno de polígono · poça: platô até 30% e cauda longa */
const ONDA: readonly (readonly [number, number])[] = [[0, 0], [0.8, 0], [0.9, 0.35], [FRENTE, 1], [0.99, 0.3], [1, 0]];
const POCA: readonly (readonly [number, number])[] = [[0, 1], [0.3, 0.92], [0.46, 0.6], [0.64, 0.28], [0.82, 0.08], [1, 0]];

export interface EstiloMarcas {
  /** cor da onda e da poça (0xRRGGBB) */
  readonly corOnda: number; readonly corPoca: number;
  /** true = luz (aditiva, para piso escuro); false = tinta (normal, para piso claro) */
  readonly aditiva: boolean;
}

export class TelaImpacto {
  readonly malhas: THREE.Mesh[] = [];
  private readonly texOnda = textura(ONDA);
  private readonly texPoca = textura(POCA);
  /** acima do piso, m (o disco que cai abaixo da curva da bacia some pelo teste de profundidade: "escorre" na bacia) */
  private readonly folga = { onda: 0.0015, poca: 0.001 };

  constructor(cena: THREE.Scene, estilo: EstiloMarcas) {
    const geo = new THREE.PlaneGeometry(2, 2);
    geo.rotateX(-Math.PI / 2);
    for (let i = 0; i < CAPACIDADE; i++) {
      const m = new THREE.Mesh(
        geo, new THREE.MeshBasicMaterial({ map: this.texOnda, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
      );
      m.frustumCulled = false;
      m.renderOrder = 14;
      this.malhas.push(m);
    }
    this.estilo(estilo);
    cena.add(...this.malhas);
  }

  /** Troca cor e mistura (a mesma variante de programa nas duas: só o blending muda o estado, não o shader). */
  estilo(e: EstiloMarcas): void {
    for (const m of this.malhas) {
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.blending = e.aditiva ? THREE.AdditiveBlending : THREE.NormalBlending;
      mat.userData['corOnda'] = e.corOnda; mat.userData['corPoca'] = e.corPoca;
      mat.needsUpdate = true;
    }
  }

  /** Copia as marcas vivas para as malhas. */
  escrever(ondas: Ondas): void {
    ondas.marcas.forEach((k, i) => {
      const m = this.malhas[i]!, mat = m.material as THREE.MeshBasicMaterial, a = ondas.opacidade(k);
      m.visible = a > 0.003;
      if (!m.visible) return;
      const onda = k.tipo === 'onda', r = ondas.raio(k);
      mat.map = onda ? this.texOnda : this.texPoca;
      mat.color.setHex((onda ? mat.userData['corOnda'] : mat.userData['corPoca']) as number);
      mat.opacity = Math.min(1, a);
      m.position.set(k.x, k.y + (onda ? this.folga.onda : this.folga.poca), k.z);
      m.scale.setScalar(onda ? r / FRENTE : r);
    });
  }

  esconder(): void { for (const m of this.malhas) m.visible = false; }

  /** Para o aquecimento: todas visíveis com opacidade 0 (o ANGLE só gera o shader no 1º desenho); o próximo quadro esconde. */
  preparar(): THREE.Mesh[] { for (const m of this.malhas) { m.visible = true; (m.material as THREE.MeshBasicMaterial).opacity = 0; } return this.malhas; }
}
