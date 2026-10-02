// gerado por pipeline/medir-malhas.ts — não editar à mão
import type { Geometria } from '../../src/content/formatos-gerados.ts';

export default {
  id: 'mw-meteo',
  origem: 'dump-3ds/obj/parts/MW_Meteo/MW_Meteo.obj',
  volume: 0.00000457553125,
  centro: { x: -0.00000250981306998, y: 0.00163792759106, z: -1.45835523307e-7 },
  inerciaPorDensidade: { xx: 7.0348190309e-10, yy: 1.3399083591e-9, zz: 6.63794098215e-10, xy: -9.99312693967e-14, yz: -6.79819734384e-14, xz: -2.62758370514e-12 },
  yMin: -0.0024427,
  yMax: 0.006554,
  raioMax: 0.0230544838129,
  metodo: 'voxel',
  passoMm: 0.25,
  malhaHash: '55394f69fbc263df',
} satisfies Geometria;
