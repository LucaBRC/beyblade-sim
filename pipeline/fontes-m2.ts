// claude---(integra-assets)
// Peças novas de Beat Lynx TH170WD, Twisted Tempo 145WD, Blitz Striker 100RSF e Proto Nemesis AD145D (acervo/modelagem/<bey>/ficha.json).
// Onde a ficha diz que o STL do dono é cópia exata de uma malha do dump (triângulos e corpos casados), a fonte é o dump; senão, o STL de física
// (mm, Y para cima, eixo em x = z = 0, fundo em y = 0). Track, ponta e roda que o jogo já tem (tr-145, tr-100, tr-ad145, bo-wd, bo-d) são as do jogo.
import type { Fonte } from './fontes.ts';

const stl = (id: string, bey: string, arquivo: string): Fonte => ({ id, origem: `modelagem/fisica/${bey}/${arquivo}.stl` });
// baseNoZero: o glb pronto do acervo tem o fundo de cada malha em 0, e o dump traz a origem 0,03 a 2,5 mm do fundo (a roda Twisted, 2,47 mm)
const dump = (id: string, pasta: string): Fonte => ({ id, origem: `dump-3ds/obj/parts/${pasta}/${pasta}.obj`, baseNoZero: true });

export const FONTES_M2: readonly Fonte[] = [
  dump('fo-lynx', 'FO_Lynx'),
  stl('cw-lynx', 'beat-lynx-th170wd', 'cw-lynx--plastico'),
  stl('mw-beat', 'beat-lynx-th170wd', 'mw-beat--metal'),
  stl('tr-th170', 'beat-lynx-th170wd', 'tr-th170--plastico'),
  dump('fo-tempo', 'FO_Tempo'),
  dump('cw-tempo', 'CW_Tempo'),
  dump('mw-twisted', 'MW_Twisted'),
  dump('fo-striker-ii', 'FO_Striker_4D'),
  dump('cw-striker-ii', 'CW_Striker2'),
  dump('mw-blitz', 'MW_Blitz'),
  stl('bo-rsf', 'blitz-striker-100rsf', 'bo-rsf--borracha'),
  dump('fo-nemesis-x', 'FO_Nemesis_X'),
  dump('cw-nemesis-x', 'CW_Nemesis_X'),
  dump('mw-proto', 'MW_Proto'),
];
