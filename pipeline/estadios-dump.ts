// claude---(leva-estadios-dump)
// Mapas de altura dos estádios do dump do 3DS que o BB-10 (bb_1, alturas-bb10.ts) deixou de fora: bb_2 … bb_6.
// Mesmo caminho do bb10: o OBJ do dump já está em mm reais (1 unidade = 1 mm, y para cima; conferido nas peças do mesmo
// dump), então escala 1,0 e nenhum fator; rasteriza o maior y numa grade de 1 mm e desfoca σ 1,5 mm.
// Cada malha do OBJ é `meshN_<material>`; a lista `incluir` diz quais N viram relevo. Critério do bb10:
//  - fora: malhas `_hidden` (colisão e planos auxiliares), os parafusos/marcadores (`neji01`, 2 triângulos acima da borda),
//    os decalques do piso (`stage03`, `moyou*`: 0,1 a 3 mm acima do chão de verdade) e as faixas de luz (`light*`);
//  - dentro: chão, rampa, borda, paredes, saliências e a base.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from './fontes.ts';
import { lerObj } from './malha.ts';
import { codificarUint16, desfocar, rasterizarAlturas } from './estadio.ts';
import type { AlturasGeradas } from '../src/content/formatos-gerados.ts';

const PASTA = 'dump-3ds/obj/stadium';
const SIGMA_MM = 1.5;
const UNIDADE_MM = 0.01;

export interface FonteDump {
  /** pasta do OBJ em dump-3ds/obj/stadium (o arquivo tem o mesmo nome) */
  readonly obj: string;
  /** índices N das malhas `meshN_…` que entram no relevo */
  readonly incluir: readonly number[];
}

export interface EstadioDump {
  readonly id: string;
  readonly fontes: readonly FonteDump[];
  /** a grade vai de −raio a +raio mm, passo 1 mm */
  readonly raio: number;
}

export const ESTADIOS_DUMP: readonly EstadioDump[] = [
  // bb_2: o hexágono do bb_1 com a tigela côncava e lisa (centro a 1,0 mm, sem o disco plano). 0 = decalque `stage03`; 7–12 = parafusos
  { id: 'dump-bb2', fontes: [{ obj: 'bb_2', incluir: [1, 2, 3, 4, 5, 6, 13] }], raio: 225 },
  // bb_3: o bb_2 com a gaiola (`kanaami01`, rede de metal em r 173,5, y 49–94) e dois anéis de moldura: sem saída. 6 = oculta
  { id: 'dump-bb3', fontes: [{ obj: 'bb_3', incluir: [1, 2, 3, 4, 5, 7, 8, 15, 16, 17] }], raio: 225 },
  // bb_4: tigela de 330 mm com 4 bolsos redondos de 100 mm nas diagonais (4 vãos nos eixos). 5 = decalque `moyou02`; 27–28 = ocultas
  { id: 'dump-bb4', fontes: [{ obj: 'bb_4', incluir: [0, 1, 2, 3, 4, 26, ...Array.from({ length: 20 }, (_, i) => 6 + i)] }], raio: 300 },
  // bb_4 sem os bolsos: só a tigela e o lábio de 51,4 mm até r 185 (nenhuma parede), com o ring-out no lábio. Variante de teste (tecla E):
  // com os bolsos o `medirParede` mede a parede deles (r 196–297, 100 mm) e o raio de fora vai a ~304 mm
  { id: 'dump-bb4-sem-bolsos', fontes: [{ obj: 'bb_4', incluir: [0, 1, 2, 3, 4, 26] }], raio: 200 },
  // bb_5: redondo, 3 paredes de 88 mm; o flipper (peça móvel) entra FIXO, na pose da malha: deitado sob o chão (topo 15,0 contra 16,3 mm).
  // 3 = decalque `moyou03`; 8–9 = faixas de luz; 4–7, 11–12, 15–16 = ocultas
  { id: 'dump-bb5', fontes: [{ obj: 'bb_5_BB_5', incluir: [0, 1, 2, 10, 13, 14] }, { obj: 'bb_5_flipper', incluir: [0] }], raio: 210 },
  // bb_6: octógono sem paredes (borda plana a 46,5 mm), tigela lisa de centro a 1,2 mm. 0 = decalque `stage03`, 1–4 = manchas `fire01`
  // (+2 mm sobre a rampa), 5 = faixa de luz `light03`, 9–16 = parafusos
  { id: 'dump-bb6', fontes: [{ obj: 'bb_6', incluir: [6, 7, 8, 17, 18, 19] }], raio: 250 },
];

export const origemDump = (e: EstadioDump): string => e.fontes.map((f) => `${PASTA}/${f.obj}/${f.obj}.obj`).join(' + ');

/** Triângulos (mm) das malhas escolhidas de uma fonte; erro se faltar alguma. */
export function triangulosDaFonte(f: FonteDump): { nomes: string[]; triangulos: Float64Array[] } {
  const todas = lerObj(readFileSync(join(ACERVO, PASTA, f.obj, `${f.obj}.obj`), 'utf8'));
  const escolhidas = todas.filter((m) => f.incluir.includes(Number(/^mesh(\d+)_/.exec(m.nome)?.[1])));
  if (escolhidas.length !== f.incluir.length) throw new Error(`${f.obj}: esperava ${f.incluir.length} malhas, achei ${escolhidas.length}`);
  if (escolhidas.some((m) => m.nome.includes('hidden'))) throw new Error(`${f.obj}: malha oculta na lista`);
  return { nomes: escolhidas.map((m) => m.nome), triangulos: escolhidas.map((m) => m.triangulos) };
}

export function gerarAlturasDump(e: EstadioDump, fontes: readonly FonteDump[] = e.fontes): {
  dados: AlturasGeradas; bruta: Float64Array; alturas: Float64Array
} {
  const grade = { n: 2 * e.raio + 1, passo: 1, origem: -e.raio };
  const partes = fontes.map(triangulosDaFonte);
  const bruta = rasterizarAlturas(partes.flatMap((p) => p.triangulos), grade);
  const alturas = desfocar(bruta, grade.n, SIGMA_MM / grade.passo);
  const dados: AlturasGeradas = {
    id: e.id,
    origem: origemDump(e),
    n: grade.n,
    passoMm: grade.passo,
    origemMm: grade.origem,
    unidadeMm: UNIDADE_MM,
    sigmaMm: SIGMA_MM,
    malhas: partes.flatMap((p) => p.nomes),
    base64: codificarUint16(alturas, UNIDADE_MM),
  };
  return { dados, bruta, alturas };
}
