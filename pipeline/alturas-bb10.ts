// claude---(pipeline-estadio)
// Monta o mapa de altura do estádio bb10 a partir de dump-3ds/obj/stadium/bb_1/bb_1.obj.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from './fontes.ts';
import { lerObj, transformar } from './malha.ts'; // claude---(estadio-real)
import { codificarUint16, desfocar, rasterizarAlturas } from './estadio.ts';
import type { AlturasGeradas } from '../src/content/formatos-gerados.ts';

export const ORIGEM_BB10 = 'dump-3ds/obj/stadium/bb_1/bb_1.obj';
export const GRADE_BB10 = { n: 451, passo: 1, origem: -225 };
// mesh5 é decalque; mesh7–12 são marcadores
const INCLUIR = ['mesh0', 'mesh1', 'mesh2', 'mesh3', 'mesh4', 'mesh6', 'mesh13'];
const SIGMA_MM = 1.5;
const UNIDADE_MM = 0.01;
// claude---(estadio-real) Escala da malha. Fonte: mfbeyblade.fandom.com/wiki/Beystadium_Attack_Type (diâmetro total 34 cm).
// "Total" é lido como a parede externa (mesh13), a maior peça do estádio de verdade; o hexágono do dump (mesh6, até
// 446 mm) é a base do cenário do jogo e fica fora da conta. Fator uniforme: x, y e z juntos, calculado da própria malha.
// Alternativa descartada: a borda da tigela (330,5 mm) daria 1,029; fica no relatório como suposição.
export const DIAMETRO_REAL_MM = 340;
const PAREDE_EXTERNA = 'mesh13';

export function gerarAlturasBb10(): { dados: AlturasGeradas; bruta: Float64Array; alturas: Float64Array } {
  const todas = lerObj(readFileSync(join(ACERVO, ORIGEM_BB10), 'utf8'));
  const malhas = todas.filter((m) => INCLUIR.includes(m.nome.split('_')[0]!));
  if (malhas.length !== INCLUIR.length) throw new Error(`esperava ${INCLUIR.length} malhas, achei ${malhas.length}`);
  // claude---(estadio-real) o raio da parede externa é medido na malha; o fator leva o diâmetro a DIAMETRO_REAL_MM
  const parede = malhas.find((m) => m.nome.startsWith(`${PAREDE_EXTERNA}_`));
  if (!parede) throw new Error(`malha ${PAREDE_EXTERNA} (parede externa) ausente`);
  let rParede = 0;
  for (let i = 0; i < parede.triangulos.length; i += 3) rParede = Math.max(rParede, Math.hypot(parede.triangulos[i]!, parede.triangulos[i + 2]!));
  const fatorEscala = DIAMETRO_REAL_MM / (2 * rParede);
  const escaladas = malhas.map((m) => transformar(m, (x, y, z) => [x * fatorEscala, y * fatorEscala, z * fatorEscala]));
  const bruta = rasterizarAlturas(escaladas.map((m) => m.triangulos), GRADE_BB10);
  const alturas = desfocar(bruta, GRADE_BB10.n, SIGMA_MM / GRADE_BB10.passo);
  const dados: AlturasGeradas = {
    id: 'bb10',
    origem: ORIGEM_BB10,
    n: GRADE_BB10.n,
    passoMm: GRADE_BB10.passo,
    origemMm: GRADE_BB10.origem,
    unidadeMm: UNIDADE_MM,
    sigmaMm: SIGMA_MM,
    fatorEscala, // claude---(estadio-real)
    malhas: malhas.map((m) => m.nome),
    base64: codificarUint16(alturas, UNIDADE_MM),
  };
  return { dados, bruta, alturas };
}
