// claude---(vfx)
// Pós-processamento da transmissão: bloom (three/addons) em alvo HDR com MSAA. Sem bloom (look 1 ou preset
// baixo) renderiza direto, sem custo de composer por quadro.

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
  private readonly composer: EffectComposer;
  private readonly bloom: UnrealBloomPass;
  private ligado = false;

  // claude---(vfx-desempenho) o composer nasce já na carga (antes nascia no primeiro V): os shaders dele e as variantes
  // dos materiais para o alvo HDR compilam na carga (aquecer.ts), não no meio da batalha (602 ms medidos no 1º V)
  constructor(renderer: THREE.WebGLRenderer, cena: THREE.Scene, camera: THREE.Camera) {
    this.renderer = renderer;
    this.cena = cena;
    this.camera = camera;
    const t = this.renderer.getSize(new THREE.Vector2());
    const alvo = new THREE.WebGLRenderTarget(t.x, t.y, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(this.renderer, alvo);
    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.composer.setSize(t.x, t.y);
    this.bloom = new UnrealBloomPass(t, 0, 0, 1);
    this.composer.addPass(new RenderPass(this.cena, this.camera));
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
  }

  /** Liga o bloom com estes parâmetros, ou desliga (b nulo). */
  configurar(b: Bloom | null): void {
    this.ligado = b !== null;
    if (!b) return;
    const p = this.bloom;
    p.strength = b.forca; p.radius = b.raio; p.threshold = b.limiar;
  }

  /** claude---(vfx-desempenho) o alvo HDR do composer: aquecer.ts compila a variante "alvo de render" com ele. */
  get alvo(): THREE.WebGLRenderTarget { return this.composer.renderTarget1; }

  /** claude---(vfx-desempenho) os materiais dos passes (quadros de tela cheia), para compilar antes do primeiro V. */
  materiais(): THREE.Material[] {
    const lista: THREE.Material[] = [];
    for (const passe of [...this.composer.passes, this.composer.copyPass]) {
      for (const v of Object.values(passe) as unknown[]) {
        for (const x of Array.isArray(v) ? v : [v]) if (x instanceof THREE.Material) lista.push(x);
      }
    }
    return lista;
  }

  /** claude---(vfx-desempenho) um desenho por caminho (composer e direto), para o aquecimento (aquecer.ts). */
  desenharTudo(): void {
    this.composer.render();
    this.renderer.render(this.cena, this.camera);
  }

  render(): void {
    if (this.ligado) this.composer.render();
    else this.renderer.render(this.cena, this.camera);
  }

  redimensionar(w: number, h: number): void { this.composer.setSize(w, h); }
}
