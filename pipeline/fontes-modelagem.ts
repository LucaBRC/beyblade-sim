// claude---(integra-stl)
// Peças com malha feita no Blender (acervo/modelagem/fisica/<pasta>/<arquivo>.stl), lidas cruas: mm, Y para cima, fundo em
// y = 0, eixo em x = z = 0 (exportar_fisica.py no acervo). A massa vem sempre do dado; a malha dá forma, contorno, centro e
// inércia (as cascas de jogo se sobrepõem: volume × densidade não vale).
import type { Fonte } from './fontes.ts';
import { FONTES_L1A } from './fontes-l1a.ts'; // claude---(assets-l1a)
import { FONTES_L1B } from './fontes-l1b.ts'; // claude---(assets-l1b)
import { FONTES_M1 } from './fontes-m1.ts'; // claude---(integra-assets)
import { FONTES_M2 } from './fontes-m2.ts'; // claude---(integra-assets)
import { FONTES_M3 } from './fontes-m3.ts'; // claude---(integra-assets)
import { FONTES_M4 } from './fontes-m4.ts'; // claude---(integra-assets)
import { FONTES_LEVA_DUMP_COMBOS } from './fontes-leva-dump-combos.ts'; // claude---(leva-dump-combos)
import { FONTES_LEVA_REX_SERPENT } from './fontes-leva-rex-serpent.ts'; // claude---(leva-rex-serpent)
import { FONTES_DUMP_SOLTAS } from './fontes-dump-soltas.ts'; // claude---(leva-dump-soltas)
import { FONTES_THINGIVERSE } from './fontes-thingiverse.ts'; // claude---(leva-thingiverse)
import { FONTES_LEVA_EVOLUTION_DS } from './fontes-leva-evolution-ds.ts'; // claude---(leva-evolution-ds)
import { FONTES_LEVA_V2_A } from './fontes-leva-v2-a.ts'; // claude---(leva-v2-a)
import { FONTES_METAL_PECAS } from './fontes-metal-pecas.ts'; // claude---(metal-pecas)
import { FONTES_LEVA_UML_DRAGO } from './fontes-leva-uml-drago.ts'; // claude---(uml-drago)

const modelagem = (id: string, pasta: string, arquivo = id): Fonte => ({ id, origem: `modelagem/fisica/${pasta}/${arquivo}.stl` });

const LDRAGO = 'l-drago-destroy-f-s';

export const FONTES_MODELAGEM: readonly Fonte[] = [
  // claude---(integra-modelos) Sol Blaze V145AS, todo feito no Blender (o dump não tem): o bo-as leva a AS inteira (a ponta e o
  // anel solto); o tr-v145 leva a placa do modo na pose da malha
  modelagem('mw-sol', 'sol-blaze'),
  modelagem('cw-blaze', 'sol-blaze'),
  modelagem('fo-blaze', 'sol-blaze'),
  modelagem('tr-v145', 'sol-blaze'),
  modelagem('bo-as', 'sol-blaze'),
  // Diablo Nemesis X:D do STL do dono (acervo/modelagem/diablo-stl/relatorio.md), no lugar das malhas do dump: o mw-diablo é
  // frame + core (a roda única do jogo), o bo-x-d está na ponta XF
  modelagem('mw-diablo', 'diablo-nemesis-x-d', 'mw-diablo--metal'),
  // claude---(modos-malhas) Ultimate Balance: o frame virado entre o core e o X:D, 3,214 mm abaixo do fundo do core (yMin < 0 no quadro do
  // mw-diablo: o hR segue o do core). Pose e sobreposição medida em acervo/modelagem/diablo-stl/modos/diablo_ub.py;
  // a malha é a soma das cascas do core e do frame (sem booleana), para o volume e o I3 serem os das peças
  modelagem('mw-diablo-ub', 'diablo-nemesis-x-d', 'mw-diablo--ub--metal'),
  modelagem('cw-nemesis', 'diablo-nemesis-x-d', 'cw-nemesis--plastico'),
  modelagem('fo-nemesis', 'diablo-nemesis-x-d', 'fo-nemesis--plastico'),
  { ...modelagem('bo-x-d', 'diablo-nemesis-x-d', 'bo-x-d--plastico'), fundo4d: true },
  // L-Drago Destroy F:S do STL do dono (acervo/modelagem/l-drago-destroy/LEIAME.md). A roda 4D vai em duas peças: o frame
  // (metal) no lugar da roda e o core (PC + borracha) no lugar da clear wheel, que este bey não tem; o frame na pose do
  // modo Ataque (o Absorção é o mesmo frame girado 180°: data/beys/l-drago-destroy-f-s.ts). A F:S no estado S (o do STL)
  modelagem('mw-l-drago-destroy', LDRAGO, 'mw-l-drago-destroy-frame-ataque--metal'),
  {
    ...modelagem('cw-l-drago-destroy', LDRAGO, 'mw-l-drago-destroy-core--pc-e-borracha'),
    // as aletas e os frisos de borracha; o STL deles tem o fundo a 14,760 mm no bey e o do core a 14,633 (materiais.json)
    borrachaStl: { origem: `modelagem/fisica/${LDRAGO}/mw-l-drago-destroy-core-borracha--borracha.stl`, dyMm: 14.760 - 14.633 },
  },
  modelagem('fo-l-drago-iii', LDRAGO, 'fo-l-drago-iii--plastico'),
  { ...modelagem('bo-f-s', LDRAGO, 'bo-f-s-estado-s--plastico'), fundo4d: true },
  ...FONTES_L1A, // claude---(assets-l1a) Evil Befall, Grand Cetus e Fang Leone: as peças separadas do STL montado do dono
  ...FONTES_L1B, // claude---(assets-l1b) Scythe Kronos, Spiral Lyre e Flame Byxis (peças do dump)
  ...FONTES_M1, // claude---(integra-assets) Storm Pegasus v2, Lightning L-Drago, Kreis Cygnus e Flash Sagittario
  ...FONTES_M2, // claude---(integra-assets) Beat Lynx, Twisted Tempo, Blitz Striker e Proto Nemesis
  ...FONTES_M3, // claude---(integra-assets) Phantom Orion, Variares, Duo Uranus e Fusion Hades
  ...FONTES_M4, // claude---(integra-assets) Death Quetzalcoatl, Omega Dragonis, Mercury Anubis e Wing Pegasis
  ...FONTES_LEVA_DUMP_COMBOS, // claude---(leva-dump-combos) Samurai Ifrit, Bakushin Susanow, Counter Leone, Jade Jupiter, Dark Gasher, Earth Virgo
  ...FONTES_LEVA_REX_SERPENT, // claude---(leva-rex-serpent) Nightmare Rex, Cyclone Herculeo e Poison Serpent
  ...FONTES_DUMP_SOLTAS, // claude---(leva-dump-soltas) Crown, Gil, Fox, Ionis, Orso, Divine, Forbidden, TR145, F, FB e as peças do dump do L-Drago Destructor
  ...FONTES_THINGIVERSE, // claude---(leva-thingiverse) tracks 160 e SR200, 8 pontas, rodas Clay, Cyber, Khaos X e Mad, clear wheels Gemios e Pisces
  ...FONTES_LEVA_EVOLUTION_DS, // claude---(leva-evolution-ds) Evolution (3DS), DS e mobile
  ...FONTES_LEVA_V2_A, // claude---(leva-v2-a) Storm Aquario v2
  ...FONTES_METAL_PECAS, // claude---(metal-pecas) pontas BS, MB, RB e tracks DF105, CH120, GB145 (revolução, por medidas)
  ...FONTES_LEVA_UML_DRAGO, // claude---(uml-drago) clear wheel Assault do Ultimate Meteo L-Drago Assault 85XF
];
