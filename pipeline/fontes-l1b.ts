// claude---(assets-l1b)
// Peças do dump 3DS dos 3 beys da leva 1B dos assets do dono (Scythe Kronos T125EDS, Spiral Lyre ED145MF, Flame Byxis 230WD).
// Os corpos dos STL do dono são cópias do dump (vértices iguais a < 0,001 mm; acervo/modelagem/<bey>/separacao-confiavel.md),
// então a geometria vem do dump, como nos beys do lote A e B. O hR de cada bey vem da montagem do STL (montagem.json).
import type { Fonte } from './fontes.ts';

const parte = (id: string, pasta: string): Fonte => ({ id, origem: `dump-3ds/obj/parts/${pasta}/${pasta}.obj` });

export const FONTES_L1B: readonly Fonte[] = [
  parte('mw-scythe', 'MW_Scyth'),
  parte('mw-spiral', 'MW_Spiral'),
  parte('cw-kronos', 'CW_Kronos'),
  parte('cw-lyre', 'CW_Lyra'),
  parte('cw-byxis', 'CW_Byxis'),
  parte('fo-kronos', 'FO_Kronos'),
  parte('fo-lyre', 'FO_Lyra'),
  parte('fo-byxis', 'FO_Byxis'),
  parte('tr-230', 'TR_230'),
  parte('bo-eds', 'BO_EDS'),
  parte('bo-mf', 'BO_MF'),
];
