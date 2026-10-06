// claude---(leva-estadios-outros)
// Cores dos estádios novos na visão (só desenho: fora do sim, dos dados e do hash). Mesma ideia da tabela COR da Arena (estadio-arena-visao.ts):
// uma cor para o piso (dentro da face de dentro da parede), uma para a parede e uma para o topo dela. Estádio fora desta tabela fica no degradê por altura.
import type { EstadioCompilado } from '../../content/compilar-estadio.ts';
import { medirParede } from '../../content/medir-parede.ts';
import type { CoresZonas } from './cena.ts';

export interface PaletaEstadio {
  readonly piso: number;
  readonly parede: number;
  readonly topo: number;
  /** de onde veio a cor */
  readonly fonte: string;
}

const DS = 'textura do rip do DS (rips-jogos/ds_metal-fusion-cyber-pegasus/modelos): média do PNG lida nas UV de cada face, ponderada por área e alfa;';
// claude---(estadios-cor)
const DUMP = 'textura do dump do 3DS (acervo/dump-3ds/obj/stadium, PNG lido nas UV de cada face, ponderado por área e alfa; MTL sem textura = Kd branco):';
const BB10 ='palpite: o BB-10 padrão tem paredes azul-escuras (Beywiki/Fandom, Beystadium Attack Type); o STL do Thingiverse não traz cor.';

export const PALETAS_ESTADIO: Readonly<Record<string, PaletaEstadio>> = {
  // DS: piso = a malha da tigela, parede = a malha de fora, topo = as faces do topo da parede. No Tournament a tigela é a textura vermelha (lambert2)
  'ds-normal': { piso: 0x2d3142, parede: 0x2c2c2c, topo: 0xa1a1a1, fonte: `${DS} tigela azul-marinho escuro, casca preta, paredes cinza-claro` },
  'ds-gravel': { piso: 0x191926, parede: 0x5b5b5b, topo: 0xb3b4b5, fonte: `${DS} tigela quase preta, casca cinza, paredes cinza-claro` },
  'ds-ice': { piso: 0x3a7ace, parede: 0x5990d4, topo: 0xd4e8f7, fonte: `${DS} gelo azul, paredes azul-gelo` },
  'ds-tournament': { piso: 0x882831, parede: 0x5a3e75, topo: 0x54235a, fonte: `${DS} tigela vermelha, anel roxo` },
  'ds-dead-or-alive': { piso: 0x686868, parede: 0x545e5c, topo: 0x36886b, fonte: `${DS} tigela cinza com o logo, cerca verde translúcida` },
  'hexagono-fixed': { piso: 0x59627a, parede: 0x1f3a7a, topo: 0x2f55b0, fonte: BB10 },
  'hexagono-flatbottom': { piso: 0x59627a, parede: 0x1f3a7a, topo: 0x2f55b0, fonte: BB10 },
  // 3D impressa em peça única, sem cor na fonte: cinza de PLA (palpite)
  'pigworthy-centro': {
    piso: 0x8d96a8, parede: 0x8d96a8, topo: 0xb0b8c8, fonte: 'palpite: peça impressa em 3D (Thingiverse 4150726), o STL não traz cor; cinza de PLA'
  },
  // octógono de Burst: o Standard Type tem tampa transparente com botões azuis (WBO, B-09); tons azuis (palpite)
  'caneruyank-octogono': {
    piso: 0x2f4770, parede: 0x4a5f86, topo: 0x6f84ad,
    fonte: 'palpite: azul do Burst Beystadium Standard Type (worldbeyblade.org, B-09); o STL do Thingiverse não traz cor'
  },
  // claude---(estadios-cor) Dump do 3DS (dump-3ds/obj/stadium/<bb_N>): piso = tigela (disco + rampas), parede = faces laterais da parede, topo = faces de cima
  // da parede em y >= 98% do topo
  'bb10': {
    piso: 0xb9b9b6, parede: 0x0161bd, topo: 0x0560b7,
    fonte: `${DUMP} bb_1: tigela metálica cinza-claro, parede azul (kinzoku_ao; o Attack Type é azul na Beywiki)`
  },
  'bb10-liso': { piso: 0xb9b9b6, parede: 0x0161bd, topo: 0x0560b7, fonte: `${DUMP} bb_1 (o mesmo bb10, tigela lisa): tigela cinza-claro, parede azul` },
  'bb10-sem-bacia': { piso: 0xb9b9b6, parede: 0x0161bd, topo: 0x0560b7, fonte: `${DUMP} bb_1 (o mesmo bb10, sem a bacia): tigela cinza-claro, parede azul` },
  'dump-bb2': { piso: 0xb6b6b3, parede: 0x08a001, topo: 0x099b04, fonte: `${DUMP} bb_2: tigela cinza-claro, parede verde (kinzoku_midori)` },
  'dump-bb3': { piso: 0xb6b6b3, parede: 0xb91d1c, topo: 0xb33030, fonte: `${DUMP} bb_3: tigela cinza-claro, parede vermelha (kinzoku_aka) com anéis cinza` },
  'dump-bb4': {
    piso: 0xb4b5b3, parede: 0x8e8d8e, topo: 0x8e8d8e,
    fonte: `${DUMP} bb_4: tigela cinza-claro; as paredes dos bolsos (blinn2/4) NÃO têm textura no dump, usa o metal das tampas (kinzoku16)`
  },
  'dump-bb4-sem-bolsos': {
    piso: 0xb4b5b3, parede: 0xc3b891, topo: 0xc3b891,
    fonte: `${DUMP} bb_4: tigela cinza-claro; o lábio é a média da faixa amarela e preta (danger_kai) com o metal (kinzoku02)`
  },
  'dump-bb5': { piso: 0xa3a0c9, parede: 0x738f80, topo: 0x417c84, fonte: `${DUMP} bb_5: tigela lilás (kinzoku15), paredes verde-azuladas (bampar02/03)` },
  'dump-bb6': {
    piso: 0x777677, parede: 0xff8800, topo: 0x7f807e, fonte: `${DUMP} bb_6: tigela cinza-escuro (fire02), borda cinza (fire06), saia laranja de chamas (fire05)`
  },
  // O estádio do beyblade-arena: as mesmas cores da malha dele na visão do jogo (estadio-arena-visao.ts, COR.prato e COR.parede; topo = parede × 1,25 como lá)
  'arena': {
    piso: 0x2c3a55, parede: 0x3a475e, topo: 0x495976,
    fonte: 'tabela COR de estadio-arena-visao.ts (prato 0x2c3a55, parede 0x3a475e; topo = parede × 1,25), a cor do beyblade-arena'
  },
  // Impressões 3D do dono (acervo/modelagem/*/pintar_estadio.py): piso preto e paredes azul-escuras (variante preta do BB-10, Fandom Beystadium Attack Type);
  // Blender linear → sRGB
  'estadio-ikpoo-modular': { piso: 0x29292d, parede: 0x1d3c90, topo: 0x2750b0, fonte: 'pintar_estadio.py do acervo (PINTURA_IKPOO: base preta, parede azul-escura; BB-10 em mfbeyblade.fandom.com/wiki/Beystadium_Attack_Type); topo = parede mais clara (palpite)' },
  // 3MF do Cardavid3234: casco com displaycolor #000000 (basematerial "Metallic"); piso = média do disco de 3D/Texture (azul-marinho com grade hexagonal e mira
  // rosa)
  'estadio-cardavid3234': {
    piso: 0x090c2e, parede: 0x101010, topo: 0x2a2a2e,
    fonte: 'BeybladeStadium.3mf: casco #000000 (levantado a 0x101010 para ver o relevo) e média da textura do piso; topo = casco mais claro (palpite)'
  },
  // Tinkercad do dono: o Kd de obj.mtl (piso = group_0_3684408, parede = group_1_2829873, topo = o anel group_0_6383466)
  'burst-custom': {
    piso: 0x383838, parede: 0x2b2e31, topo: 0x61676a, fonte: 'obj.mtl do tinker.obj: Kd (0,2196), (0,1686 0,1804 0,1922) e (0,3804 0,4039 0,4157)'
  },
};

/** Zonas de cor do estádio, com a face de dentro da parede medida no mapa; `undefined` = sem paleta (degradê por altura). */
export function coresDoEstadio(id: string, g: EstadioCompilado): CoresZonas | undefined {
  const p = PALETAS_ESTADIO[id];
  return p ? { piso: p.piso, parede: p.parede, topo: p.topo, interno: medirParede(g).interno } : undefined;
}
