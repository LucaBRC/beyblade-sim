// claude---(vfx-quarks)
// Carregamento e cache das texturas do Kenney Particle Pack (public/vfx/kenney/).

import * as THREE from 'three';

export const TEXTURAS_KENNEY = {
  faisca: 'spark_04.png',
  clarao: 'flare_01.png',
  anel: 'circle_05.png',
  corte: 'slash_01.png',
  estrela: 'star_04.png',
  fumaca: 'smoke_04.png',
  detrito: 'dirt_02.png',
  queimado: 'scorch_01.png',
  rastro: 'trace_02.png',
} as const;

export type NomeTexturaKenney = keyof typeof TEXTURAS_KENNEY;

const cacheTexturas = new Map<NomeTexturaKenney, THREE.Texture>();

export function caminhoKenney(arquivo: string): string {
  const base =
    typeof import.meta !== 'undefined' && (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL
      ? (import.meta as unknown as { env: { BASE_URL: string } }).env.BASE_URL
      : '/';
  const prefixo = base.endsWith('/') ? base : `${base}/`;
  return `${prefixo}vfx/kenney/${arquivo}`;
}

export function obterTextura(chave: NomeTexturaKenney): THREE.Texture {
  const existente = cacheTexturas.get(chave);
  if (existente) return existente;

  if (typeof document === 'undefined') {
    const ficticia = new THREE.Texture();
    cacheTexturas.set(chave, ficticia);
    return ficticia;
  }

  const arquivo = TEXTURAS_KENNEY[chave];
  const loader = new THREE.TextureLoader();
  const tex = loader.load(caminhoKenney(arquivo));
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  cacheTexturas.set(chave, tex);
  return tex;
}

/** Pré-carrega assincronamente todas as texturas necessárias antes da renderização */
export async function aquecerTexturasQuarks(): Promise<void> {
  if (typeof document === 'undefined') return;
  const loader = new THREE.TextureLoader();
  const chaves = Object.keys(TEXTURAS_KENNEY) as NomeTexturaKenney[];
  await Promise.all(
    chaves.map(async (k) => {
      if (cacheTexturas.has(k)) return;
      const arquivo = TEXTURAS_KENNEY[k];
      const tex = await loader.loadAsync(caminhoKenney(arquivo));
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      cacheTexturas.set(k, tex);
    })
  );
}
