// claude---(vfx-desempenho)
// Compila os shaders ANTES do primeiro uso. Sem isto o three compila no quadro em que o material aparece pela
// primeira vez e o laço trava (medido na GTX 1060, src/tools/diag/quadros: 1423 ms quando o glb entra na rodada,
// 602 ms no primeiro V para o bloom, a frio; 70–85 ms com o cache de shader do Chrome).
// Cada material tem duas variantes de programa: a da tela (sRGB) e a de alvo de render (linear, sem tone mapping),
// que é a do composer do bloom E a do passe de transmissão dos glb. As duas saem daqui. `compileAsync` usa o
// KHR_parallel_shader_compile: o link roda fora da thread principal e o laço não para enquanto isso.

import * as THREE from 'three';
import type { PosProcesso } from './posprocesso.ts';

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

/**
 * Sem objeto: a cena inteira (camadas, aura, rastros e estádio, mesmo invisíveis: o compile do three percorre tudo) e os
 * passes do bloom. Com objeto: um glb que chegou (texturas, programas e desenho, antes de ele entrar na cena).
 * Depois de compilar, desenha uma vez pelos dois caminhos: o ANGLE (D3D11) só gera o executável do shader no 1º DESENHO
 * (86 ms medidos no 1º V mesmo com tudo compilado). Fora do rAF: o quadro seguinte redesenha o canvas, então nunca aparece.
 * `ocultas`: camadas e aura, que invisíveis não são desenhadas; aqui vão com uma instância (a matriz zerada não pinta nada)
 * e voltam ao estado certo no próximo aposCiclo (escrever / atualizar).
 */
export async function aquecerVfx(o: { renderer: THREE.WebGLRenderer; camera: THREE.Camera; cena: THREE.Scene }, pos: PosProcesso,
  ocultas: readonly THREE.Mesh[], objeto?: THREE.Object3D): Promise<void> {
  const { renderer, camera, cena } = o, antes = renderer.info.programs?.length ?? 0;
  if (objeto) {
    subirTexturas(renderer, objeto);
    await aquecer(renderer, camera, cena, pos.alvo, objeto);
    if ((renderer.info.programs?.length ?? 0) === antes) return; // glb sem programa novo: nada a desenhar (os existentes já foram)
  }
  else {
    await aquecer(renderer, camera, cena, pos.alvo, cena);
    await aquecer(renderer, camera, cena, pos.alvo, cenaDosMateriais(pos.materiais()));
  }
  if (objeto) cena.add(objeto);
  else for (const m of ocultas) { m.visible = true; if (m instanceof THREE.InstancedMesh) m.count = 1; }
  // sem culling: na carga a câmera ainda não olhou para o estádio (o OrbitControls só atualiza no 1º quadro) e o frustum
  // descartava os beys e o estádio; o 1º quadro de verdade ainda criava a variante BackSide do passe de transmissão (362 ms)
  const culling: THREE.Object3D[] = [];
  cena.traverse((x) => { if (x.frustumCulled) { culling.push(x); x.frustumCulled = false; } });
  pos.desenharTudo();
  for (const x of culling) x.frustumCulled = true;
  if (objeto) cena.remove(objeto);
}
