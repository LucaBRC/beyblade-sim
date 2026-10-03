// claude---(vfx-desempenho)
// Compila os shaders ANTES do primeiro uso. Sem isto o three compila no quadro em que o material aparece pela
// primeira vez e o laço trava (medido na GTX 1060, src/tools/diag/quadros: 1423 ms quando o glb entra na rodada,
// 602 ms no primeiro V para o bloom, a frio; 70–85 ms com o cache de shader do Chrome).
// Cada material tem duas variantes de programa: a da tela (sRGB) e a de alvo de render (linear, sem tone mapping),
// que é a do composer do bloom E a do passe de transmissão dos glb. As duas saem daqui. `compileAsync` usa o
// KHR_parallel_shader_compile: o link roda fora da thread principal e o laço não para enquanto isso.

import * as THREE from 'three';

export async function aquecer(renderer: THREE.WebGLRenderer, camera: THREE.Camera, cena: THREE.Scene,
  alvoHdr: THREE.WebGLRenderTarget, objeto: THREE.Object3D): Promise<void> {
  const antes = renderer.getRenderTarget();
  for (const alvo of [alvoHdr, null]) {
    renderer.setRenderTarget(alvo); // a variante sai do alvo atual (WebGLPrograms.getParameters)
    const pronto = renderer.compileAsync(objeto, camera, cena); // luzes da cena: o mesmo programa do render
    renderer.setRenderTarget(antes);
    await pronto;
  }
}

/** Texturas de um objeto (mapas dos glb) sobem para a GPU agora, não no primeiro quadro que as desenha. */
export function subirTexturas(renderer: THREE.WebGLRenderer, objeto: THREE.Object3D): void {
  const vistas = new Set<THREE.Texture>();
  objeto.traverse((o) => {
    const m = o instanceof THREE.Mesh ? (o.material as THREE.Material | THREE.Material[]) : null;
    for (const x of Array.isArray(m) ? m : m ? [m] : []) {
      for (const v of Object.values(x)) if (v instanceof THREE.Texture && !vistas.has(v)) { vistas.add(v); renderer.initTexture(v); }
    }
  });
}

/** Uma cena só com os materiais dos passes (bloom, saída): os quadros de tela cheia deles não estão na cena. */
export function cenaDosMateriais(materiais: readonly THREE.Material[]): THREE.Scene {
  const cena = new THREE.Scene(), geo = new THREE.PlaneGeometry(2, 2);
  for (const m of materiais) cena.add(new THREE.Mesh(geo, m));
  return cena;
}
