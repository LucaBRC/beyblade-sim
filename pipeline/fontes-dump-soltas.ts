// claude---(leva-dump-soltas)
// Peças do dump do 3DS que sobraram da lista B1 do censo (06-10-2026): Crown, Gil, Fox, Ionis e Orso (face + Energy Ring), as rodas Divine
// e Forbidden, o track TR145, as pontas F e FB, e as versões do dump do 4D Core e do Metal Frame do L-Drago Destructor (peças alternativas).
// Os nomes do dump estão trocados: CW_Destructor é o Metal Frame (5,311 cm³ e 9,48 mm de altura, a mesma peça do STL do dono, 5,314 cm³ e 9,40) e MW_L_Drago3
// é o 4D Core de PC + borracha (5,054 cm³ e 8,11 mm, contra 5,025 e 8,10 do core do STL). No jogo, o frame é a roda de metal e o core a clear wheel.
import type { Fonte } from './fontes.ts';

const parte = (id: string, pasta: string): Fonte => ({ id, origem: `dump-3ds/obj/parts/${pasta}/${pasta}.obj` });

export const FONTES_DUMP_SOLTAS: readonly Fonte[] = [
  parte('fo-crown', 'FO_Crown'),
  parte('fo-gil', 'FO_Gil'),
  parte('fo-fox', 'FO_Fox'),
  parte('fo-ionis', 'FO_Ionis'),
  parte('fo-orso', 'FO_Orso'),
  parte('cw-crown', 'CW_Crown'),
  parte('cw-gil', 'CW_Gil'),
  parte('cw-fox', 'CW_Fox'),
  parte('cw-ionis', 'CW_Ionis'),
  parte('cw-orso', 'CW_Orso'),
  parte('mw-divine', 'MW_Divine'),
  parte('mw-forbidden', 'MW_Forbidden'),
  parte('tr-tr145', 'TR_TR145'),
  parte('bo-f', 'BO_F'),
  parte('bo-fb', 'BO_FB'),
  parte('mw-l-drago-destructor-dump', 'CW_Destructor'), // o Metal Frame (zamak)
  // o 4D Core: PC (1820 faces, textura 0A) + as aletas de borracha (840 faces, 1A)
  { ...parte('cw-destructor-dump', 'MW_L_Drago3'), malhaBorracha: 'mesh0_MW_L_Drago31A_Mat' },
];
