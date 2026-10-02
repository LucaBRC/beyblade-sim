// claude---(pipeline-malhas)
// Converte as propriedades de massa (mm) para o formato Geometria (SI).
import { createHash } from 'node:crypto'; // claude---(massa-aberta)
import { propriedadesDaPeca } from './propriedades.ts'; // claude---(massa-aberta)
import { perfilDaMalha } from './perfil.ts'; // claude---(pilha-assento)
import type { Fonte } from './fontes.ts';
import type { Geometria } from '../src/content/formatos-gerados.ts';

const MM = 1e-3;

// claude---(massa-aberta)
/** Identifica os triângulos de entrada (já preparados): se o acervo ou o `preparar` mudar, o hash muda. */
export function hashDaMalha(tri: Float64Array): string {
  return createHash('sha256').update(new Uint8Array(tri.buffer, tri.byteOffset, tri.byteLength)).digest('hex').slice(0, 16);
}

// claude---(massa-aberta)
export interface MedidaGeometria {
  readonly geometria: Geometria;
  /** dispersão % entre os volumes por eixo (0 = fechada) */
  readonly abertura: number;
  /** só no voxel: fração dos voxels de dentro com enrolamento entre 0,5 e 0,6 */
  readonly fracaoIncerta: number | null;
  readonly segundos: number;
}

// claude---(massa-aberta)
export function medirGeometria(f: Fonte, tri: Float64Array): MedidaGeometria {
  const t0 = performance.now();
  // malha aberta vai por voxel (enrolamento generalizado), fechada pela divergência
  const r = propriedadesDaPeca(tri);
  const p = r.propriedades;
  const i = p.inercia;
  const k = 1e-15; // mm⁵ → m⁵
  const geometria: Geometria = {
    id: f.id,
    origem: f.origem,
    volume: p.volume * 1e-9,
    centro: { x: p.centro.x * MM, y: p.centro.y * MM, z: p.centro.z * MM },
    inerciaPorDensidade: { xx: i.xx * k, yy: i.yy * k, zz: i.zz * k, xy: i.xy * k, yz: i.yz * k, xz: i.xz * k },
    yMin: p.yMin * MM,
    yMax: p.yMax * MM,
    raioMax: p.raioMax * MM,
    metodo: r.metodo, // claude---(massa-aberta)
    ...(r.metodo === 'voxel' ? { passoMm: r.propriedades.passo } : {}), // claude---(massa-aberta)
    malhaHash: hashDaMalha(tri), // claude---(massa-aberta)
    perfil: perfilDaMalha(tri), // claude---(pilha-assento) mm, topo e fundo por célula
  };
  return {
    geometria,
    abertura: r.abertura,
    fracaoIncerta: r.metodo === 'voxel' ? r.propriedades.fracaoIncerta : null,
    segundos: (performance.now() - t0) / 1000,
  };
}

// claude---(massa-aberta)
export const geometriaDe = (f: Fonte, tri: Float64Array): Geometria => medirGeometria(f, tri).geometria;
