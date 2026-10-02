// claude---(visao-batalha)
// O bey da visão: cada faixa do contorno (raio r(θ) em N ângulos) vira um anel extrudado,
// com a lateral e as duas tampas, uma malha por material (metal, plástico, borracha).
// A origem do grupo é o centro de massa e o eixo é +Y, como o corpo do sim.

import * as THREE from 'three';
import type { BeySpec, FaixaContorno, Material } from '../../sim/bey-spec.ts';

const MATERIAIS: readonly Material[] = ['metal', 'plastico', 'borracha'];

/**
 * Geometria do anel só com as amostras de `material`: para cada k, o quad da lateral entre as
 * amostras k e k+1 (y0 → y1) e a fatia de cada tampa. `deslocamento` leva y de "acima do fundo da ponta"
 * para o quadro do corpo (− spec.l). Triângulos com a frente voltada para fora.
 */
export function geometriaDoAnel(f: FaixaContorno, material: Material, deslocamento: number): THREE.BufferGeometry | null {
  const n = f.raios.length;
  const yb = f.y0 + deslocamento, yt = f.y1 + deslocamento;
  const raio = (k: number): number => f.raios[((k % n) + n) % n] as number;
  const ang = (k: number): number => (2 * Math.PI * k) / n;
  const px = (k: number): number => raio(k) * Math.cos(ang(k));
  const pz = (k: number): number => raio(k) * Math.sin(ang(k));
  /** normal horizontal da lateral na amostra k, pela diferença central do perfil */
  const normal = (k: number): number[] => {
    const tx = px(k + 1) - px(k - 1), tz = pz(k + 1) - pz(k - 1);
    const m = Math.hypot(tx, tz) || 1;
    return [tz / m, 0, -tx / m];
  };
  const pos: number[] = [], nor: number[] = [];
  const tri = (a: number[], b: number[], c: number[], na: number[], nb: number[], nc: number[]): void => {
    pos.push(...a, ...b, ...c);
    nor.push(...na, ...nb, ...nc);
  };
  const cima = [0, 1, 0], baixo = [0, -1, 0];
  for (let k = 0; k < n; k++) {
    if (f.materiais[k] !== material) continue;
    const k1 = k + 1;
    const na = normal(k), nb = normal(k1);
    const A = [px(k), yb, pz(k)], B = [px(k1), yb, pz(k1)], C = [px(k1), yt, pz(k1)], D = [px(k), yt, pz(k)];
    tri(A, C, B, na, nb, nb);
    tri(A, D, C, na, na, nb);
    tri([0, yt, 0], C, D, cima, cima, cima); // tampa de cima
    tri([0, yb, 0], A, B, baixo, baixo, baixo); // tampa de baixo
  }
  if (pos.length === 0) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return geo;
}

/** Materiais de desenho: metal cinza, plástico translúcido na cor do lado, borracha quase preta. */
export function materiaisDeDesenho(cor: number): Record<Material, THREE.Material> {
  return {
    metal: new THREE.MeshStandardMaterial({ color: 0xb4b8bf, metalness: 0.9, roughness: 0.3 }),
    plastico: new THREE.MeshStandardMaterial({ color: cor, metalness: 0.1, roughness: 0.25, transparent: true, opacity: 0.6, depthWrite: false }),
    borracha: new THREE.MeshStandardMaterial({ color: 0x111113, metalness: 0, roughness: 0.9 }),
  };
}

/** Bey completo: anéis do contorno, ponta e eixo. */
export function grupoBey(spec: BeySpec, cor: number): THREE.Group {
  const g = new THREE.Group();
  const mat = materiaisDeDesenho(cor);
  for (const f of spec.contorno) {
    for (const m of MATERIAIS) {
      const geo = geometriaDoAnel(f, m, -spec.l);
      if (geo) g.add(new THREE.Mesh(geo, mat[m]));
    }
  }
  const topoPonta = spec.contorno[0]?.y0 ?? 0.004;
  const ponta = new THREE.Mesh(
    new THREE.CylinderGeometry(Math.max(spec.ponta.raio, 0.001), 0.0006, topoPonta, 16),
    mat.metal,
  );
  ponta.position.y = topoPonta / 2 - spec.l;
  g.add(ponta);
  const eixo = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -spec.l, 0), new THREE.Vector3(0, 0.06, 0)]),
    new THREE.LineBasicMaterial({ color: 0xffdd33 }),
  );
  g.add(eixo);
  return g;
}
