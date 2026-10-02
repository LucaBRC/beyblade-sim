// claude---(pilha-assento)
// Perfil por célula de uma malha (mm): para cada célula do plano xz, o raio vertical pelo centro dela cruza quais
// triângulos? Topo e fundo = o maior e o menor y desses cruzamentos (y por interpolação baricêntrica no triângulo).
// Triângulo vertical não é cruzado pelo raio. Grade alinhada em múltiplos do passo (a mesma para todas as peças).
import { Buffer } from 'node:buffer';
import { PASSO_PERFIL_MM, VAZIO_PERFIL } from '../src/core/assento.ts';
import type { PerfilGerado } from '../src/content/formatos-gerados.ts';

/** 1 µm por unidade do Uint16: cobre 65,5 mm de altura por peça. */
export const UNIDADE_PERFIL_MM = 0.001;

export function perfilDaMalha(tri: Float64Array, passo: number = PASSO_PERFIL_MM): PerfilGerado {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let v = 0; v < tri.length; v += 3) {
    x0 = Math.min(x0, tri[v]!); x1 = Math.max(x1, tri[v]!);
    z0 = Math.min(z0, tri[v + 2]!); z1 = Math.max(z1, tri[v + 2]!);
  }
  const gi0 = Math.floor(x0 / passo), gj0 = Math.floor(z0 / passo);
  const gnx = Math.floor(x1 / passo) - gi0 + 1, gnz = Math.floor(z1 / passo) - gj0 + 1;
  const topo = new Float64Array(gnx * gnz).fill(-Infinity), fundo = new Float64Array(gnx * gnz).fill(Infinity);
  for (let t = 0; t < tri.length; t += 9) {
    const ax = tri[t]!, ay = tri[t + 1]!, az = tri[t + 2]!;
    const bx = tri[t + 3]!, by = tri[t + 4]!, bz = tri[t + 5]!;
    const cx = tri[t + 6]!, cy = tri[t + 7]!, cz = tri[t + 8]!;
    const den = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    if (Math.abs(den) < 1e-12) continue;
    // células cujo centro (i + 0,5)·passo cai na caixa do triângulo
    const ia = Math.ceil(Math.min(ax, bx, cx) / passo - 0.5), ib = Math.floor(Math.max(ax, bx, cx) / passo - 0.5);
    const ja = Math.ceil(Math.min(az, bz, cz) / passo - 0.5), jb = Math.floor(Math.max(az, bz, cz) / passo - 0.5);
    for (let i = ia; i <= ib; i++) {
      const px = (i + 0.5) * passo;
      for (let j = ja; j <= jb; j++) {
        const pz = (j + 0.5) * passo;
        const a = ((bz - cz) * (px - cx) + (cx - bx) * (pz - cz)) / den;
        const b = ((cz - az) * (px - cx) + (ax - cx) * (pz - cz)) / den;
        const g = 1 - a - b;
        if (a < -1e-9 || b < -1e-9 || g < -1e-9) continue;
        const y = a * ay + b * by + g * cy;
        const q = (i - gi0) * gnz + (j - gj0);
        if (y > topo[q]!) topo[q] = y;
        if (y < fundo[q]!) fundo[q] = y;
      }
    }
  }
  return codificar(topo, fundo, gi0, gj0, gnx, gnz, passo);
}

/** Recorta nas células com material e grava em Uint16 (base = menor fundo, arredondado para baixo na unidade). */
function codificar(topo: Float64Array, fundo: Float64Array, gi0: number, gj0: number, gnx: number, gnz: number, passo: number): PerfilGerado {
  let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity, yMin = Infinity;
  for (let a = 0; a < gnx; a++) {
    for (let b = 0; b < gnz; b++) {
      const f = fundo[a * gnz + b]!;
      if (f === Infinity) continue;
      a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); yMin = Math.min(yMin, f);
    }
  }
  if (a0 === Infinity) throw new Error('perfil: nenhuma célula com material');
  const nx = a1 - a0 + 1, nz = b1 - b0 + 1;
  // 12 algarismos, como o medir-malhas grava: o valor em memória é o mesmo que volta do arquivo
  const baseMm = Number((Math.floor(yMin / UNIDADE_PERFIL_MM) * UNIDADE_PERFIL_MM).toPrecision(12));
  const canal = (dados: Float64Array, vazio: number): string => {
    const bytes = Buffer.alloc(2 * nx * nz);
    for (let a = 0; a < nx; a++) {
      for (let b = 0; b < nz; b++) {
        const y = dados[(a + a0) * gnz + (b + b0)]!;
        const v = y === vazio ? VAZIO_PERFIL : Math.round((y - baseMm) / UNIDADE_PERFIL_MM);
        if (v < 0 || v > VAZIO_PERFIL || (v === VAZIO_PERFIL && y !== vazio)) throw new Error(`perfil: y = ${y} mm fora da faixa do Uint16`);
        bytes.writeUInt16LE(v, 2 * (a * nz + b));
      }
    }
    return bytes.toString('base64');
  };
  return {
    passoMm: passo, i0: gi0 + a0, j0: gj0 + b0, nx, nz, baseMm, unidadeMm: UNIDADE_PERFIL_MM,
    topo: canal(topo, -Infinity), fundo: canal(fundo, Infinity),
  };
}
