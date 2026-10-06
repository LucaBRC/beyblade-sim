// claude---(leva-efeitos-sons)
// Os arquivos de public/vfx/3ds/ (PNG das texturas, modelos/ com OBJ e MTL) e o carregamento deles pelo three.
// Mesmo padrão do quarks/texturas.ts (Kenney): caminho pelo BASE_URL do Vite, cache por nome, sem document no Node.

import * as THREE from 'three';

/** as 13 texturas distintas dos 13 efeitos (copiadas de acervo/vfx/3ds/<efeito>/, idênticas byte a byte entre as pastas) */
export const TEXTURAS_3DS = [
  'hibana01.png', 'hibana02.png', 'hibana03.png', 'hibana04.png', 'bay_sonic01.png', 'sonic.png',
  'uzu02.png', 'uzu04.png', 'uzu05.png', 'boost01.png', 'aura01.png', 'aura_aka.png', 'aura_kin.png',
] as const;

export function caminho3ds(arquivo: string): string {
  const base = typeof import.meta !== 'undefined' ? (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL : undefined;
  const prefixo = base ? (base.endsWith('/') ? base : `${base}/`) : '/';
  return `${prefixo}vfx/3ds/${arquivo}`;
}

const cache = new Map<string, THREE.Texture>();

/** Baixa uma textura do 3DS (cache por nome). Repete nas duas direções: a rolagem de UV passa de 1. */
export async function carregarTextura3ds(arquivo: string): Promise<THREE.Texture> {
  const feita = cache.get(arquivo);
  if (feita) return feita;
  const tex = await new THREE.TextureLoader().loadAsync(caminho3ds(arquivo));
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(arquivo, tex);
  return tex;
}
