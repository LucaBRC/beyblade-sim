// claude---(pipeline-malhas)
// Malhas do acervo que viram geometria do jogo (data/geometria/<id>.gerado.ts).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { juntar, lerObj, lerStl, limites, recentrar, transformar } from './malha.ts'; // claude---(sistema-4d) claude---(beys-lote-b) limites, transformar
import type { Malha } from './malha.ts';
import { escalarPara } from './escalar.ts';
import { FONTES_MODELAGEM } from './fontes-modelagem.ts'; // claude---(integra-stl)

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
  /** claude---(sistema-4d) fundo 4D (ponta que inclui o track): gera contorno também (o de mw-, cw- e tr- já sai sempre) */
  readonly fundo4d?: boolean;
  /**
   * claude---(beys-lote-b) só translação em y, que leva o yMin da peça inteira a 0; x e z ficam (a origem do dump é o
   * eixo de giro). Não é `preparar`: o manifesto-bey.ts lê `preparar` como recentrar (caixa em x e z) e soma esta
   * translação ao dyM, porque o Blender abre o OBJ cru. Só o MW_Gravity tem (yMin −3,056 mm na pose do dump).
   */
  readonly baseNoZero?: true;
  /** claude---(integra-stl) borracha num STL à parte (`origem` no acervo; `dyMm` leva o fundo dele, em 0, ao quadro da peça) */
  readonly borrachaStl?: { readonly origem: string; readonly dyMm: number };
}

const parte = (id: string, pasta: string): Fonte => ({ id, origem: `dump-3ds/obj/parts/${pasta}/${pasta}.obj` });

const FD_LARGURA_MM = 27.78, FD_ALTURA_MM = 21.18; // claude---(sistema-4d) F:D pela Beywiki (Big_Bang_Pegasis_F:D): "Full Width 27.78 mm", "Full Height 21.18 mm"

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
  // claude---(beys-lote-b) Gravity Destroyer AD145WD, Hades Kerbecs BD145DS, Vulcan Horuseus 145D, Storm Aquario 100HF/S e
  // Thermal Lacerta WA130HF (WD, 145 e Storm já estão acima). Peças com modo (Gravity, BD145, HF/S) ficam na pose da malha.
  // O MW_Gravity desce a −3,056 mm (a borda, na pose do dump): entra com baseNoZero, só translação em y.
  { ...parte('mw-gravity', 'MW_Gravity'), baseNoZero: true },
  parte('fo-destroyer', 'FO_Destroyer'),
  parte('fo-kerbecs', 'FO_Kerbecs'),
  parte('fo-horuseus', 'FO_Horuseus'),
  parte('fo-aquario', 'FO_Aquario'),
  parte('fo-lacerta', 'FO_Lacerta'),
  parte('cw-destroyer', 'CW_Destroyer'),
  parte('cw-kerbecs', 'CW_Kerbecs'),
  parte('cw-horuseus', 'CW_Horuseus'),
  parte('cw-aquario', 'CW_Aquario'),
  parte('cw-lacerta', 'CW_Lacerta'),
  parte('mw-hades', 'MW_Hades'),
  parte('mw-vulcan', 'MW_Vulcan'),
  parte('mw-thermal', 'MW_Thermal'),
  parte('tr-ad145', 'TR_AD145'),
  parte('tr-bd145', 'TR_BD145'),
  parte('tr-100', 'TR_100'),
  parte('tr-wa130', 'TR_WA130'),
  parte('bo-ds', 'BO_DS'),
  parte('bo-d', 'BO_D'),
  parte('bo-hf-s', 'BO_HF_S_HF'), // HF/S no modo HF (o de ataque; o bey é de ataque): a afiada recolhida, rente à face
  parte('bo-hf', 'BO_HF'),
  // claude---(sistema-4d) claude---(diablo) Diablo Nemesis X:D: CW Nemesis (a de 38 mm; a CW_Nemesis_X tem 46), face, fundo X:D
  // e a MW_Diablo do dump, versão HWS oca (10,5 g/cm³ com 51,4 g): entra com o OK do dono, a massa publicada e a forma da malha
  // claude---(integra-stl) as 4 peças agora vêm do STL do dono (pipeline/fontes-modelagem.ts)
  // claude---(sistema-4d) do Big Bang Pegasis F:D: roda Cosmic (MW_Cosmic_m: metal + PC Frame numa malha só, fechada),
  // Energy Ring e face Pegasis III, e o fundo F:D, que o dump não tem: a malha do X:D na medida do F:D (escalarPara)
  parte('mw-cosmic', 'MW_Cosmic_m'),
  parte('cw-pegasus-iii', 'CW_Pegasis3'),
  parte('fo-pegasus-iii', 'FO_Pegasus_4D'),
  // claude---(integra-modelos) a F:D volta ao X:D escalado: o dono reprovou a F:D do Blender (03-10); entra a do Big Bang refeito
  { ...parte('bo-f-d', 'BO_X_D'), preparar: (m) => escalarPara(m, FD_LARGURA_MM, FD_ALTURA_MM), fundo4d: true },
  ...FONTES_MODELAGEM, // claude---(integra-stl) Sol Blaze, Diablo Nemesis e L-Drago Destroy, malhas do Blender
];

/**
 * Todos os triângulos da fonte (todos os objetos do OBJ juntos), já preparados, em mm. Com `objeto`,
 * só a malha com esse nome (erro se não existir). O `preparar` roda igual; das fontes de OBJ só o bo-f-d tem
 * `preparar` (claude---(sistema-4d) a escala sai da caixa da malha inteira, sem `objeto`). Um `recentrar` ou uma escala
 * pela caixa, aplicados só a uma submalha, a deslocariam em relação à peça.
 */
export function carregarTriangulos(f: Fonte, objeto?: string): Float64Array {
  let bruto = lerMalhas(f);
  if (objeto !== undefined) {
    bruto = bruto.filter((m) => m.nome === objeto);
    if (bruto.length === 0) throw new Error(`${f.id}: objeto '${objeto}' não existe em ${f.origem}`);
  }
  const malha: Malha = { nome: f.id, triangulos: juntar(bruto) };
  const pronta = (f.preparar ? f.preparar(malha) : malha).triangulos;
  // claude---(beys-lote-b) a translação da peça inteira, também quando só uma submalha é pedida
  const dy = deslocamentoYMm(f);
  return dy === 0 ? pronta : transformar({ nome: f.id, triangulos: pronta }, (x, y, z) => [x, y + dy, z]).triangulos;
}

function lerMalhas(f: Fonte): Malha[] {
  const caminho = join(ACERVO, f.origem);
  return f.origem.endsWith('.stl') ? [lerStl(readFileSync(caminho))] : lerObj(readFileSync(caminho, 'utf8'));
}

/** claude---(beys-lote-b) translação em y (mm) do `baseNoZero`: −yMin da peça inteira crua; 0 sem a marca. */
export function deslocamentoYMm(f: Fonte): number {
  return f.baseNoZero ? -limites(juntar(lerMalhas(f))).min[1] : 0;
}

/** claude---(integra-stl) Os triângulos da borracha (mm, quadro da peça): o objeto `malhaBorracha` do OBJ ou o `borrachaStl`; null sem borracha. */
export function carregarBorracha(f: Fonte): Float64Array | null {
  if (f.malhaBorracha !== undefined) return carregarTriangulos(f, f.malhaBorracha);
  if (!f.borrachaStl) return null;
  const { origem, dyMm } = f.borrachaStl;
  return transformar(lerStl(readFileSync(join(ACERVO, origem))), (x, y, z) => [x, y + dyMm, z]).triangulos;
}
