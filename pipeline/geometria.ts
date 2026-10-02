// claude---(pipeline-malhas)
// Converte as propriedades de massa (mm) para o formato Geometria (SI).
import { propriedadesMassa } from './massa.ts';
import type { Fonte } from './fontes.ts';
import type { Geometria } from '../src/content/formatos-gerados.ts';

const MM = 1e-3;

export function geometriaDe(f: Fonte, tri: Float64Array): Geometria {
  const p = propriedadesMassa(tri);
  const i = p.inercia;
  const k = 1e-15; // mm⁵ → m⁵
  return {
    id: f.id,
    origem: f.origem,
    volume: p.volume * 1e-9,
    centro: { x: p.centro.x * MM, y: p.centro.y * MM, z: p.centro.z * MM },
    inerciaPorDensidade: { xx: i.xx * k, yy: i.yy * k, zz: i.zz * k, xy: i.xy * k, yz: i.yz * k, xz: i.xz * k },
    yMin: p.yMin * MM,
    yMax: p.yMax * MM,
    raioMax: p.raioMax * MM,
  };
}
