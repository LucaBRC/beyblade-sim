// claude---(pipeline-malhas)
// Malhas do acervo que viram geometria do jogo (data/geometria/<id>.gerado.ts).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { juntar, lerObj, lerStl, limites, recentrar, transformar } from './malha.ts'; // claude---(sistema-4d) limites, transformar
import type { Malha } from './malha.ts';

export const ACERVO = process.env.BEY_ACERVO ?? 'D:/beyblade/acervo';

export interface Fonte {
  readonly id: string;
  /** relativo ao acervo, com barras normais */
  readonly origem: string;
  /** ajuste aplicado depois da leitura (eixo de giro = Y, base em yMin, centrada em x=z=0) */
  readonly preparar?: (m: Malha) => Malha;
  /**
   * Nome (`o` do OBJ) da malha que é a borracha da peça. Só a L-Drago II tem: a Fandom (Energy Ring -
   * L-Drago II) diz que a borracha "cobre a maior parte da circunferência"; no dump, a malha 1A é a camada de fora.
   */
  readonly malhaBorracha?: string;
  /** claude---(sistema-4d) fundo 4D (ponta que inclui o track): gera contorno também (o de mw-, cw- e tr- já sai sempre) */
  readonly fundo4d?: boolean;
}

const parte = (id: string, pasta: string): Fonte => ({ id, origem: `dump-3ds/obj/parts/${pasta}/${pasta}.obj` });

// claude---(sistema-4d) F:D (Final Drive) da Beywiki (Big_Bang_Pegasis_F:D): "Full Width 27.78 mm", "Full Height 21.18 mm"
const FD_LARGURA_MM = 27.78;
const FD_ALTURA_MM = 21.18;

/**
 * claude---(sistema-4d) Escala a malha (em torno da origem, que é o eixo de giro) para a largura (maior extensão em x ou z)
 * e a altura (yMax − yMin) dadas; mesma escala em x e z. Serve ao F:D, que usa a forma do X:D (outro fundo 4D) por falta de malha.
 */
export function escalarPara(m: Malha, larguraMm: number, alturaMm: number): Malha {
  const { min, max } = limites(m.triangulos);
  const sh = larguraMm / Math.max(max[0] - min[0], max[2] - min[2]);
  const sy = alturaMm / (max[1] - min[1]);
  return transformar(m, (x, y, z) => [x * sh, y * sy, z * sh]);
}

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
  // claude---(sistema-4d) do Diablo Nemesis X:D: clear wheel Nemesis (a de 38 mm, como as outras 4D; a CW_Nemesis_X tem
  // 46 mm), face e o fundo X:D (ponta e track numa peça). A roda MW_Diablo do dump (Beyblade: Evolution) é a versão HWS
  // oca (Fandom, Fusion Wheel - Diablo, Trivia): 4,9 cm³ para 51,4 g dá 10,5 g/cm³, fora do zamak; fica de fora
  parte('cw-nemesis', 'CW_Nemesis'),
  parte('fo-nemesis', 'FO_Nemesis'),
  { ...parte('bo-x-d', 'BO_X_D'), fundo4d: true },
  // claude---(sistema-4d) do Big Bang Pegasis F:D: roda Cosmic (MW_Cosmic_m: metal + PC Frame numa malha só, fechada),
  // Energy Ring e face Pegasis III, e o fundo F:D, que o dump não tem: a malha do X:D na medida do F:D (escalarPara)
  parte('mw-cosmic', 'MW_Cosmic_m'),
  parte('cw-pegasus-iii', 'CW_Pegasis3'),
  parte('fo-pegasus-iii', 'FO_Pegasus_4D'),
  { ...parte('bo-f-d', 'BO_X_D'), preparar: (m) => escalarPara(m, FD_LARGURA_MM, FD_ALTURA_MM), fundo4d: true },
];

/**
 * Todos os triângulos da fonte (todos os objetos do OBJ juntos), já preparados, em mm. Com `objeto`,
 * só a malha com esse nome (erro se não existir). O `preparar` roda igual; das fontes de OBJ só o bo-f-d tem
 * `preparar` (claude---(sistema-4d) a escala sai da caixa da malha inteira, sem `objeto`). Um `recentrar` ou uma escala
 * pela caixa, aplicados só a uma submalha, a deslocariam em relação à peça.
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
