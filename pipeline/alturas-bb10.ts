// claude---(pipeline-estadio)
// Monta o mapa de altura do estádio bb10 a partir de dump-3ds/obj/stadium/bb_1/bb_1.obj.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from './fontes.ts';
import { lerObj } from './malha.ts';
import { codificarUint16, desfocar, rasterizarAlturas } from './estadio.ts';
import type { AlturasGeradas } from '../src/content/formatos-gerados.ts';

export const ORIGEM_BB10 = 'dump-3ds/obj/stadium/bb_1/bb_1.obj';
export const GRADE_BB10 = { n: 451, passo: 1, origem: -225 };
// mesh5 é decalque; mesh7–12 são marcadores
const INCLUIR = ['mesh0', 'mesh1', 'mesh2', 'mesh3', 'mesh4', 'mesh6', 'mesh13'];
const SIGMA_MM = 1.5;
const UNIDADE_MM = 0.01;

export function gerarAlturasBb10(): { dados: AlturasGeradas; bruta: Float64Array; alturas: Float64Array } {
  const todas = lerObj(readFileSync(join(ACERVO, ORIGEM_BB10), 'utf8'));
  const malhas = todas.filter((m) => INCLUIR.includes(m.nome.split('_')[0]!));
  if (malhas.length !== INCLUIR.length) throw new Error(`esperava ${INCLUIR.length} malhas, achei ${malhas.length}`);
  const bruta = rasterizarAlturas(malhas.map((m) => m.triangulos), GRADE_BB10);
  const alturas = desfocar(bruta, GRADE_BB10.n, SIGMA_MM / GRADE_BB10.passo);
  const dados: AlturasGeradas = {
    id: 'bb10',
    origem: ORIGEM_BB10,
    n: GRADE_BB10.n,
    passoMm: GRADE_BB10.passo,
    origemMm: GRADE_BB10.origem,
    unidadeMm: UNIDADE_MM,
    sigmaMm: SIGMA_MM,
    malhas: malhas.map((m) => m.nome),
    base64: codificarUint16(alturas, UNIDADE_MM),
  };
  return { dados, bruta, alturas };
}
