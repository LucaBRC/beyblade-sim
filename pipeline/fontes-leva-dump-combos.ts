// claude---(leva-dump-combos)
// Peças do dump do 3DS (e o track S130 do Thingiverse) dos combos Samurai Ifrit W145CF, Bakushin Susanow 90WF, Counter Leone D125B,
// Jade Jupiter S130, Dark Gasher CH120SF e Earth Virgo GB145BS. O dump grava cada roda da pilha Synchrome em duas poses (MW_ e CW_);
// entram só as poses que casam com o material do encaixe do jogo (metalWheel = metal, clearWheel = plástico): MW_Ifrit_cs e CW_Samurai_cs
// (Crystal Up Mode). CW_Ifrit_cm, MW_Samurai_cm (Chromium Up Mode, o padrão) e as duplicatas _sc ficam de fora (ver data/beys/samurai-ifrit-w145cf.ts).
import type { Fonte } from './fontes.ts';
import { recentrar, transformar } from './malha.ts';

const dump = (id: string, pasta: string): Fonte => ({ id, origem: `dump-3ds/obj/parts/${pasta}/${pasta}.obj` });

export const FONTES_LEVA_DUMP_COMBOS: readonly Fonte[] = [
  dump('fo-susanow', 'FO_Susanow'), dump('cw-susanow', 'CW_Susanow'), dump('mw-bakushin', 'MW_Bakushin'),
  dump('fo-ifrit', 'FO_Ifrit'), dump('mw-ifrit', 'MW_Ifrit_cs'), dump('cw-samurai', 'CW_Samurai_cs'), dump('tr-w145', 'TR_W145'), dump('bo-cf', 'BO_CF'),
  dump('mw-counter', 'MW_Counter'),
  dump('fo-jupiter', 'FO_Jupiter'), dump('cw-jupiter', 'CW_Jupiter'), dump('mw-jade', 'MW_Jade'),
  // Shield 130 do Thingiverse 7138790 (s130.stl): o STL vem com Z para cima (0 a 13,02 mm, ±17,86 em x e y); (x, y, z) → (x, z, −y) leva o eixo a Y
  // (rotação própria, sem espelhar) e `recentrar` põe o centro da caixa em x = z = 0 e o fundo em y = 0
  {
    id: 'tr-s130', origem: 'malhas-imprimiveis/thingiverse-7138790-beyblade-metal-fight-metal-fusion-parts/s130.stl',
    preparar: (m) => recentrar(transformar(m, (x, y, z) => [x, z, -y])),
  },
  dump('fo-gasher', 'FO_Gasher'), dump('cw-gasher', 'CW_Gasher'), dump('bo-sf', 'BO_SF'),
  dump('fo-virgo', 'FO_Virgo'), dump('cw-virgo', 'CW_Virgo'),
];
