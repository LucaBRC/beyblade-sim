// claude---(quina-pontas)
// Extensão da face plana: raio de suporte por azimute e cobertura do círculo, para uma tolerância de planicidade.
import type { Vert } from './vertices.ts';

export interface Suporte {
  readonly min: number;
  readonly media: number;
  readonly max: number;
  readonly rMax: number; // maior raio de vértice (o circunscrito)
  readonly n: number; // vértices no plano
}

/** Vértices a no máximo `tol` do ponto mais baixo. */
export const noPlano = (v: readonly Vert[], tol: number): Vert[] => v.filter((p) => p.y <= tol);

/**
 * Raio de suporte por azimute: h(φ) = max(x·cosφ + z·senφ) sobre os vértices do plano. Numa malha facetada o raio
 * do vértice é o circunscrito; h(φ) é o alcance real naquela direção. min/média/max sobre `passoGraus`.
 */
export function suporte(v: readonly Vert[], tol: number, passoGraus = 1): Suporte {
  const p = noPlano(v, tol);
  if (p.length === 0) return { min: 0, media: 0, max: 0, rMax: 0, n: 0 };
  let min = Infinity, max = -Infinity, soma = 0, k = 0;
  for (let g = 0; g < 360; g += passoGraus) {
    const c = Math.cos((g * Math.PI) / 180), s = Math.sin((g * Math.PI) / 180);
    let h = -Infinity;
    for (const q of p) h = Math.max(h, q.x * c + q.z * s);
    min = Math.min(min, h);
    max = Math.max(max, h);
    soma += h;
    k++;
  }
  let rMax = 0;
  for (const q of p) rMax = Math.max(rMax, q.r);
  return { min, media: soma / k, max, rMax, n: p.length };
}

/** Triângulo plano como x0,z0,x1,z1,x2,z2 (relativos ao eixo), com o denominador baricêntrico. */
const dentro = (px: number, pz: number, t: Float64Array): boolean => {
  const d = (t[3]! - t[5]!) * (t[0]! - t[4]!) + (t[4]! - t[2]!) * (t[1]! - t[5]!);
  if (d === 0) return false;
  const a = ((t[3]! - t[5]!) * (px - t[4]!) + (t[4]! - t[2]!) * (pz - t[5]!)) / d;
  const b = ((t[5]! - t[1]!) * (px - t[4]!) + (t[0]! - t[4]!) * (pz - t[5]!)) / d;
  return a >= 0 && b >= 0 && a + b <= 1;
};

/**
 * Fração de cada anel [r0, r1) coberta por triângulos com os 3 vértices no plano (y ≤ tol). `tri` em mm, com o
 * mesmo centro e yMin de `verticesUnicos`. Amostra o anel em `naz` azimutes, no raio médio.
 */
export function cobertura(
  tri: Float64Array, centro: { x: number; z: number }, yMin: number, tol: number, aneis: readonly (readonly [number, number])[], naz = 180
): number[] {
  const planos: Float64Array[] = [];
  for (let i = 0; i < tri.length; i += 9) {
    if (tri[i + 1]! - yMin > tol || tri[i + 4]! - yMin > tol || tri[i + 7]! - yMin > tol) continue;
    planos.push(
      Float64Array.of(
        tri[i]! - centro.x, tri[i + 2]! - centro.z, tri[i + 3]! - centro.x, tri[i + 5]! - centro.z, tri[i + 6]! - centro.x, tri[i + 8]! - centro.z
      )
    );
  }
  return aneis.map(([r0, r1]) => {
    const rm = (r0 + r1) / 2;
    let ok = 0;
    for (let k = 0; k < naz; k++) {
      const px = rm * Math.cos((2 * Math.PI * k) / naz), pz = rm * Math.sin((2 * Math.PI * k) / naz);
      if (planos.some((t) => dentro(px, pz, t))) ok++;
    }
    return ok / naz;
  });
}
