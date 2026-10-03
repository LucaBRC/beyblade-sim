// claude---(pipeline-malhas)
// Malhas do acervo que viram geometria do jogo (data/geometria/<id>.gerado.ts).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { juntar, lerObj, lerStl, recentrar } from './malha.ts';
import type { Malha } from './malha.ts';

export const ACERVO = process.env.BEY_ACERVO ?? 'D:/beyblade/acervo';

export interface Fonte {
  readonly id: string;
  /** relativo ao acervo, com barras normais */
  readonly origem: string;
  /** ajuste aplicado depois da leitura (eixo de giro = Y, base em yMin, centrada em x=z=0) */
  readonly preparar?: (m: Malha) => Malha;
  /**
   * Nome (`o` do OBJ) da malha que é a borracha da peça. A L-Drago II: a Fandom (Energy Ring -
   * L-Drago II) diz que a borracha "cobre a maior parte da circunferência"; no dump, a malha 1A é a camada de fora.
   * claude---(beys-lote-a) E o track R145 (as 3 asas de borracha dura, a malha 0A).
   */
  readonly malhaBorracha?: string;
}

const parte = (id: string, pasta: string): Fonte => ({ id, origem: `dump-3ds/obj/parts/${pasta}/${pasta}.obj` });

/**
 * A malha imprimível (STL do Thingiverse) já vem com Y para cima e a face de contato embaixo:
 * o perfil por fatias de y bate com o do BO_LF (raio ~3 mm embaixo, ~8,3 mm em cima) e x/z são simétricos.
 * A única transformação é a translação de `recentrar` (centro da caixa em x=z=0, yMin em 0): 16,34 × 10,75 mm
 * (Fandom: 15,82 × 11,09; BO_LF do dump: 16,48 × 11,0).
 */
const RF: Fonte = {
  id: 'bo-rf',
  origem: 'malhas-imprimiveis/thingiverse-7099250-some-metal-fight-beyblade-tracks-and-tips-credit/A-Rubber_Flat.stl',
  preparar: recentrar,
};

export const FONTES: readonly Fonte[] = [
  parte('mw-storm', 'MW_Storm'),
  parte('mw-meteo', 'MW_Meteo'),
  parte('mw-rock', 'MW_Rock'),
  parte('mw-flame', 'MW_Flame'),
  parte('cw-pegasus', 'CW_Pegasus2'), // substituto do Pegasus I, que o jogo não tem
  { ...parte('cw-l-drago-ii', 'CW_L_Drago2'), malhaBorracha: 'mesh0_CW_L_Drago2_1A_Mat' },
  parte('cw-leone', 'CW_Leone'),
  parte('cw-libra', 'CW_Libra'),
  parte('fo-pegasus', 'FO_Pegasus_baku'),
  parte('fo-l-drago', 'FO_L_Drago_baku'),
  parte('fo-leone', 'FO_Leone_baku'),
  parte('fo-libra', 'FO_Libra'),
  parte('tr-105', 'TR_105'),
  parte('tr-lw105', 'TR_LW105'),
  parte('tr-145', 'TR_145'),
  parte('tr-t125', 'TR_T125'),
  parte('bo-lf', 'BO_LF'),
  parte('bo-wb', 'BO_WB'),
  parte('bo-es', 'BO_ES'),
  RF,
  // claude---(beys-novos) peças de Dark Wolf, Flame Sagittario, Dark Bull, Galaxy Pegasus e Ray Unicorno (Ray Striker);
  // claude---(earth-eagle) e do Earth Eagle (a face entra junto das outras faces)
  parte('mw-earth', 'MW_Earth'),
  parte('mw-dark', 'MW_Dark'),
  parte('mw-galaxy', 'MW_Galaxy'),
  parte('mw-ray', 'MW_Ray'),
  parte('cw-eagle', 'CW_Eagle'),
  parte('cw-wolf', 'CW_Wolf'),
  parte('cw-sagittario', 'CW_Sagittario'),
  parte('cw-bull', 'CW_Bull'),
  parte('cw-unicorno', 'CW_Striker'),
  // a mesma malha do cw-pegasus: o manifesto dos modelos acha a geometria pelo id da peça (cw- + id), então o
  // Energy Ring Pegasus II não pode apontar para a geometria 'cw-pegasus'
  parte('cw-pegasus-ii', 'CW_Pegasus2'),
  parte('fo-wolf', 'FO_Wolf'),
  parte('fo-sagittario', 'FO_Sagittario'),
  parte('fo-bull', 'FO_Bull'),
  parte('fo-unicorno', 'FO_Striker_baku'),
  parte('fo-eagle', 'FO_Eagle'), // claude---(earth-eagle) sem massa publicada: 1 g, a regra do dono para toda face
  parte('tr-df145', 'TR_DF145'),
  parte('tr-c145', 'TR_C145'),
  parte('tr-h145', 'TR_H145'),
  parte('tr-w105', 'TR_W105'),
  parte('tr-d125', 'TR_D125'),
  parte('bo-wd', 'BO_WD'),
  parte('bo-fs', 'BO_FS'),
  parte('bo-s', 'BO_S'),
  parte('bo-sd', 'BO_SD'),
  parte('bo-r2f', 'BO_R2F'),
  parte('bo-cs', 'BO_CS'),
  // claude---(beys-lote-a) peças de Rock Aries, Storm Capricorn, Rock Scorpio, Burn Fireblaze e Rock Zurafa. TR_M145 e BO_MS
  // têm exceção documentada em tests/pipeline/geometrias.test.ts (centroide fora do eixo; aço + plástico)
  parte('mw-burn', 'MW_Burn'),
  parte('cw-aries', 'CW_Aries'),
  parte('cw-capricorn', 'CW_Capricorn'),
  parte('cw-scorpio', 'CW_Scorpio'),
  parte('cw-fireblaze', 'CW_Fireblaze'),
  parte('cw-zurafa', 'CW_Zurafa'),
  parte('fo-aries', 'FO_Aries'),
  parte('fo-capricorn', 'FO_Capricorn'),
  parte('fo-scorpio', 'FO_Scorpio'),
  parte('fo-fireblaze', 'FO_Fireblaze'),
  parte('fo-zurafa', 'FO_Zurafa'),
  parte('tr-ed145', 'TR_ED145'),
  parte('tr-m145', 'TR_M145'),
  parte('tr-135', 'TR_135'),
  // as 3 asas de borracha dura (Fandom, Spin Track - Rubber 145): no dump, a malha 0A (y 3,67 a 7,51 mm, raio até 19,98);
  // a 1A é o corpo (até 15,40 mm)
  { ...parte('tr-r145', 'TR_R145'), malhaBorracha: 'mesh1_TR_R1450A_Mat' },
  parte('bo-b', 'BO_B'),
  parte('bo-q', 'BO_Q'),
  parte('bo-jb', 'BO_JB'),
  parte('bo-ms', 'BO_MS'),
];

/**
 * Todos os triângulos da fonte (todos os objetos do OBJ juntos), já preparados, em mm. Com `objeto`,
 * só a malha com esse nome (erro se não existir). O `preparar` roda igual; hoje as fontes de OBJ não têm
 * `preparar`, mas se algum dia tiverem `recentrar`, recentrar só uma submalha a deslocaria em relação à peça.
 */
export function carregarTriangulos(f: Fonte, objeto?: string): Float64Array {
  const caminho = join(ACERVO, f.origem);
  let bruto = f.origem.endsWith('.stl') ? [lerStl(readFileSync(caminho))] : lerObj(readFileSync(caminho, 'utf8'));
  if (objeto !== undefined) {
    bruto = bruto.filter((m) => m.nome === objeto);
    if (bruto.length === 0) throw new Error(`${f.id}: objeto '${objeto}' não existe em ${f.origem}`);
  }
  const malha: Malha = { nome: f.id, triangulos: juntar(bruto) };
  return (f.preparar ? f.preparar(malha) : malha).triangulos;
}
