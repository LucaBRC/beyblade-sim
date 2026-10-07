// claude---(desempenho-modelos)
// O glb parseado é dividido por todos os `Modelos` (a batalha, os painéis do topo, os retratos): um parse por arquivo, a geometria dividida, o material copiado
// por `Modelos` (o envMap mora no contexto WebGL de cada um). Sem WebGL: `Modelos(null, ...)` e um carregador falso que conta as cargas.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { CacheDeGlb, ESTATISTICA_MODELOS, Modelos } from '../../src/tools/visao/modelos-batalha.ts';
import type { FonteDeGlb } from '../../src/tools/visao/modelos-batalha.ts';

const cena = (): THREE.Group => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.04), new THREE.MeshStandardMaterial({ color: 0x8899aa, metalness: 1, roughness: 0.3 })));
  return g;
};
const malha = (o: THREE.Object3D): THREE.Mesh => o.children[0] as THREE.Mesh;

function carregadorFalso(falhas = 0) {
  const cargas = new Map<string, number>();
  let restam = falhas;
  const f: FonteDeGlb & { cargas: Map<string, number> } = {
    cargas,
    loadAsync: (url) => {
      cargas.set(url, (cargas.get(url) ?? 0) + 1);
      if (restam-- > 0) return Promise.reject(new Error('404'));
      return Promise.resolve({ scene: cena() });
    },
  };
  return f;
}

describe('CacheDeGlb: um parse por arquivo para todos os Modelos', () => {
  it('três Modelos (batalha, topo, retratos) pedem os mesmos beys: cada glb é carregado uma vez só', async () => {
    const c = carregadorFalso(), cache = new CacheDeGlb(c);
    const parsesAntes = ESTATISTICA_MODELOS.parses;
    const [batalha, topo, retratos] = [new Modelos(null, cache), new Modelos(null, cache), new Modelos(null, cache)];
    for (const m of [batalha, topo, retratos]) { await m.carregar('a'); await m.carregar('b'); await m.carregar('a'); }
    expect([...c.cargas]).toEqual([['/modelos/a.glb', 1], ['/modelos/b.glb', 1]]);
    expect(ESTATISTICA_MODELOS.parses - parsesAntes).toBe(2);
  });

  it('a geometria é a mesma entre os Modelos; o material é uma cópia por Modelos (o envMap de um contexto não vaza para o outro)', async () => {
    const cache = new CacheDeGlb(carregadorFalso());
    const [m1, m2] = [new Modelos(null, cache), new Modelos(null, cache)];
    const [a, b] = [malha((await m1.carregar('a'))!), malha((await m2.carregar('a'))!)];
    expect(a.geometry).toBe(b.geometry);
    expect(a.material).not.toBe(b.material);
    expect((a.material as THREE.MeshStandardMaterial).color.getHex()).toBe((b.material as THREE.MeshStandardMaterial).color.getHex());
    (a.material as THREE.MeshStandardMaterial).envMapIntensity = 7; // o que um Modelos põe no seu material
    expect((b.material as THREE.MeshStandardMaterial).envMapIntensity).toBe(1);
  });

  it('o mesmo Modelos devolve a mesma cena nas chamadas seguintes (o cache dele continua)', async () => {
    const m = new Modelos(null, new CacheDeGlb(carregadorFalso()));
    expect(await m.carregar('a')).toBe(await m.carregar('a'));
  });

  it('glb que falta: o Modelos devolve null (contorno da física) e a próxima tentativa de outro Modelos busca de novo', async () => {
    const c = carregadorFalso(1), cache = new CacheDeGlb(c);
    const aviso = console.warn;
    console.warn = () => {};
    try {
      expect(await new Modelos(null, cache).carregar('a')).toBeNull();
      expect(await new Modelos(null, cache).carregar('a')).not.toBeNull();
    } finally { console.warn = aviso; }
    expect(c.cargas.get('/modelos/a.glb')).toBe(2);
  });
});
