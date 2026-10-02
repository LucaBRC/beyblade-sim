// claude---(vfx)
// Pós-processamento da transmissão: bloom (three/addons) em alvo HDR com MSAA. Sem bloom (look 1 ou preset
// baixo) renderiza direto, sem custo de composer.

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import type { Bloom } from './looks.ts';

export class PosProcesso {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly cena: THREE.Scene;
  private readonly camera: THREE.Camera;
  private composer: EffectComposer | null = null;
  private bloom: UnrealBloomPass | null = null;
  private ligado = false;

  constructor(renderer: THREE.WebGLRenderer, cena: THREE.Scene, camera: THREE.Camera) {
    this.renderer = renderer;
    this.cena = cena;
    this.camera = camera;
  }

  /** Liga o bloom com estes parâmetros, ou desliga (b nulo). O composer só nasce na primeira vez que for preciso. */
  configurar(b: Bloom | null): void {
    this.ligado = b !== null;
    if (!b) return;
    if (!this.composer) {
      const t = this.renderer.getSize(new THREE.Vector2());
      const alvo = new THREE.WebGLRenderTarget(t.x, t.y, { type: THREE.HalfFloatType, samples: 4 });
      this.composer = new EffectComposer(this.renderer, alvo);
      this.composer.setPixelRatio(this.renderer.getPixelRatio());
      this.composer.setSize(t.x, t.y);
      this.bloom = new UnrealBloomPass(t, b.forca, b.raio, b.limiar);
      this.composer.addPass(new RenderPass(this.cena, this.camera));
      this.composer.addPass(this.bloom);
      this.composer.addPass(new OutputPass());
    }
    const p = this.bloom as UnrealBloomPass;
    p.strength = b.forca; p.radius = b.raio; p.threshold = b.limiar;
  }

  render(): void {
    if (this.ligado && this.composer) this.composer.render();
    else this.renderer.render(this.cena, this.camera);
  }

  redimensionar(w: number, h: number): void { this.composer?.setSize(w, h); }
}
