// claude---(massa-aberta)
// Propriedades de massa de um sólido de densidade 1 por voxels: um voxel conta se o número de enrolamento no seu
// centro passa de 0,5 (Jacobson et al. 2013). Serve para malhas abertas, onde o teorema da divergência falha.
// Inércia: I = Σ m_i (|r|²·E − r·rᵀ) + m_i·h²/6·E, com m_i = h³; os produtos têm sinal (Ixy = −∫xy dV).

import { construirArvore, enrolamento } from './enrolamento.ts';
import { limites } from './malha.ts';
import type { PropriedadesMassa } from './massa.ts';

export interface PropriedadesVoxel extends PropriedadesMassa {
  /** aresta do voxel, na unidade da malha */
  readonly passo: number;
  /** fração dos voxels de dentro com 0,5 < w ≤ 0,6: alta = superfície de espessura zero ou dupla face */
  readonly fracaoIncerta: number;
}

const LIMIAR = 0.5;
const LIMIAR_INCERTO = 0.6;

/** `tri`: 9 números por triângulo, normais para fora. Centros dos voxels em min + h/2 (longe das faces alinhadas). */
export function propriedadesMassaVoxel(tri: Float64Array, passo: number): PropriedadesVoxel {
  if (tri.length === 0 || tri.length % 9 !== 0) throw new Error('malha vazia ou com número de coordenadas não múltiplo de 9');
  const caixa = limites(tri);
  const arv = construirArvore(tri);
  const o = [0, 1, 2].map((k) => (caixa.min[k]! + caixa.max[k]!) / 2) as [number, number, number]; // origem das somas (precisão)
  const n = [0, 1, 2].map((k) => Math.max(1, Math.ceil((caixa.max[k]! - caixa.min[k]!) / passo - 1e-9)));
  let r2 = 0;
  for (let i = 0; i < tri.length; i += 3) r2 = Math.max(r2, tri[i]! ** 2 + tri[i + 2]! ** 2);
  let dentro = 0, incerto = 0, sx = 0, sy = 0, sz = 0, sxx = 0, syy = 0, szz = 0, sxy = 0, syz = 0, sxz = 0;
  for (let i = 0; i < n[0]!; i++) {
    const x = caixa.min[0]! + (i + 0.5) * passo;
    for (let j = 0; j < n[1]!; j++) {
      const y = caixa.min[1]! + (j + 0.5) * passo;
      for (let k = 0; k < n[2]!; k++) {
        const z = caixa.min[2]! + (k + 0.5) * passo;
        const w = enrolamento(arv, x, y, z);
        if (w <= LIMIAR) continue;
        dentro++;
        if (w <= LIMIAR_INCERTO) incerto++;
        const [a, b, c] = [x - o[0], y - o[1], z - o[2]];
        sx += a; sy += b; sz += c;
        sxx += a * a; syy += b * b; szz += c * c;
        sxy += a * b; syz += b * c; sxz += a * c;
      }
    }
  }
  if (dentro === 0) throw new Error(`nenhum voxel dentro da malha (passo ${passo}): passo grande demais ou malha invertida`);
  const m = passo ** 3; // volume de cada voxel
  const vol = dentro * m;
  const proprio = (m * passo * passo) / 6; // inércia do próprio cubo em torno de um eixo que passa pelo centro dele
  const [cx, cy, cz] = [(m * sx) / vol, (m * sy) / vol, (m * sz) / vol]; // centroide relativo a `o`
  return {
    volume: vol,
    centro: { x: cx + o[0], y: cy + o[1], z: cz + o[2] },
    inercia: {
      xx: m * (syy + szz) + dentro * proprio - vol * (cy * cy + cz * cz),
      yy: m * (sxx + szz) + dentro * proprio - vol * (cz * cz + cx * cx),
      zz: m * (sxx + syy) + dentro * proprio - vol * (cx * cx + cy * cy),
      xy: -(m * sxy - vol * cx * cy),
      yz: -(m * syz - vol * cy * cz),
      xz: -(m * sxz - vol * cz * cx),
    },
    yMin: caixa.min[1],
    yMax: caixa.max[1],
    raioMax: Math.sqrt(r2),
    passo,
    fracaoIncerta: incerto / dentro,
  };
}
