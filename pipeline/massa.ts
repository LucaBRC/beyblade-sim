// claude---(pipeline-malhas)
// Propriedades de massa de um sólido de densidade 1 (Eberly, "Polyhedral Mass Properties").

import { limites } from './malha.ts';

export interface PropriedadesMassa {
  readonly volume: number;
  readonly centro: { readonly x: number; readonly y: number; readonly z: number };
  /** tensor em torno do centroide; produtos com sinal (Ixy = −∫xy dV) */
  readonly inercia: {
    readonly xx: number; readonly yy: number; readonly zz: number;
    readonly xy: number; readonly yz: number; readonly xz: number;
  };
  readonly yMin: number;
  readonly yMax: number;
  /** maior √(x²+z²) entre os vértices */
  readonly raioMax: number;
}

/** Integrais de 1, w, w², w³ e auxiliares g0..g2 para uma coordenada dos 3 vértices. */
function sub(w0: number, w1: number, w2: number): number[] {
  const t0 = w0 + w1;
  const f1 = t0 + w2;
  const t1 = w0 * w0;
  const t2 = t1 + w1 * t0;
  const f2 = t2 + w2 * f1;
  const f3 = w0 * t1 + w1 * t2 + w2 * f2;
  return [f1, f2, f3, f2 + w0 * (f1 + w0), f2 + w1 * (f1 + w1), f2 + w2 * (f1 + w2)];
}

/** `tri`: 9 números por triângulo, normais para fora (anti-horário visto de fora). */
export function propriedadesMassa(tri: Float64Array): PropriedadesMassa {
  if (tri.length === 0 || tri.length % 9 !== 0) throw new Error('malha vazia ou com número de coordenadas não múltiplo de 9');
  const caixa = limites(tri);
  const [ox, oy, oz] = [0, 1, 2].map((k) => (caixa.min[k]! + caixa.max[k]!) / 2) as [number, number, number];
  let r2 = 0;
  for (let i = 0; i < tri.length; i += 3) r2 = Math.max(r2, tri[i]! ** 2 + tri[i + 2]! ** 2);
  // integrais: volume, momentos 1ª ordem (x,y,z), cúbicas (x³,y³,z³) e mistas (xy,yz,zx)
  let vol = 0, mx = 0, my = 0, mz = 0, x3 = 0, y3 = 0, z3 = 0, xy = 0, yz = 0, zx = 0;
  for (let t = 0; t < tri.length; t += 9) {
    // origem no centro da caixa: identidade exata em malha fechada; em malha aberta limita o erro dos buracos
    const [x0, y0, z0, x1, y1, z1, x2, y2, z2] = Array.from(tri.subarray(t, t + 9), (w, k) => w - [ox, oy, oz][k % 3]!) as [
      number, number, number, number, number, number, number, number, number,
    ];
    const a1 = x1 - x0, b1 = y1 - y0, c1 = z1 - z0;
    const a2 = x2 - x0, b2 = y2 - y0, c2 = z2 - z0;
    const d0 = b1 * c2 - b2 * c1;
    const d1 = a2 * c1 - a1 * c2;
    const d2 = a1 * b2 - a2 * b1;
    const [f1x, f2x, f3x, g0x, g1x, g2x] = sub(x0, x1, x2) as [number, number, number, number, number, number];
    const [, f2y, f3y, g0y, g1y, g2y] = sub(y0, y1, y2) as [number, number, number, number, number, number];
    const [, f2z, f3z, g0z, g1z, g2z] = sub(z0, z1, z2) as [number, number, number, number, number, number];
    vol += d0 * f1x;
    mx += d0 * f2x;
    my += d1 * f2y;
    mz += d2 * f2z;
    x3 += d0 * f3x;
    y3 += d1 * f3y;
    z3 += d2 * f3z;
    xy += d0 * (y0 * g0x + y1 * g1x + y2 * g2x);
    yz += d1 * (z0 * g0y + z1 * g1y + z2 * g2y);
    zx += d2 * (x0 * g0z + x1 * g1z + x2 * g2z);
  }
  vol /= 6;
  mx /= 24; my /= 24; mz /= 24;
  x3 /= 60; y3 /= 60; z3 /= 60;
  xy /= 120; yz /= 120; zx /= 120;
  if (!(vol > 0)) {
    throw new Error(`volume negativo ou nulo (${vol}): malha com winding invertido ou aberta`);
  }
  const cx = mx / vol, cy = my / vol, cz = mz / vol; // relativos ao centro da caixa
  return {
    volume: vol,
    centro: { x: cx + ox, y: cy + oy, z: cz + oz },
    inercia: {
      xx: y3 + z3 - vol * (cy * cy + cz * cz),
      yy: x3 + z3 - vol * (cz * cz + cx * cx),
      zz: x3 + y3 - vol * (cx * cx + cy * cy),
      xy: -(xy - vol * cx * cy),
      yz: -(yz - vol * cy * cz),
      xz: -(zx - vol * cz * cx),
    },
    yMin: caixa.min[1],
    yMax: caixa.max[1],
    raioMax: Math.sqrt(r2),
  };
}

/** Volume calculado pelo fluxo em x, em y e em z. Iguais em malha fechada; a dispersão mede o quanto ela é aberta. */
export function volumesPorEixo(tri: Float64Array): [number, number, number] {
  const v: [number, number, number] = [0, 0, 0];
  for (let t = 0; t < tri.length; t += 9) {
    const p = (i: number, k: number): number => tri[t + 3 * i + k]!;
    for (let k = 0; k < 3; k++) {
      const [a, b] = [(k + 1) % 3, (k + 2) % 3];
      const n = ((p(1, a) - p(0, a)) * (p(2, b) - p(0, b)) - (p(1, b) - p(0, b)) * (p(2, a) - p(0, a))) / 2; // componente k da área
      v[k]! += n * ((p(0, k) + p(1, k) + p(2, k)) / 3);
    }
  }
  return v;
}

// claude---(massa-aberta)
/** Dispersão (%) entre os volumes por eixo, relativa ao do eixo x. 0 em malha fechada; cresce com os buracos. */
export function aberturaPercentual(tri: Float64Array): number {
  const v = volumesPorEixo(tri);
  return (100 * (Math.max(...v) - Math.min(...v))) / Math.abs(v[0]!);
}
