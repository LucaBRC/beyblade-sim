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
const BB10 = 'palpite: o BB-10 padrão tem paredes azul-escuras (Beywiki/Fandom, Beystadium Attack Type); o STL do Thingiverse não traz cor.';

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
  'pigworthy-centro': { piso: 0x8d96a8, parede: 0x8d96a8, topo: 0xb0b8c8, fonte: 'palpite: peça impressa em 3D (Thingiverse 4150726), o STL não traz cor; cinza de PLA' },
  // octógono de Burst: o Standard Type tem tampa transparente com botões azuis (WBO, B-09); tons azuis (palpite)
  'caneruyank-octogono': { piso: 0x2f4770, parede: 0x4a5f86, topo: 0x6f84ad, fonte: 'palpite: azul do Burst Beystadium Standard Type (worldbeyblade.org, B-09); o STL do Thingiverse não traz cor' },
  // Tinkercad do dono: o Kd de obj.mtl (piso = group_0_3684408, parede = group_1_2829873, topo = o anel group_0_6383466)
  'burst-custom': { piso: 0x383838, parede: 0x2b2e31, topo: 0x61676a, fonte: 'obj.mtl do tinker.obj: Kd (0,2196), (0,1686 0,1804 0,1922) e (0,3804 0,4039 0,4157)' },
};

/** Zonas de cor do estádio, com a face de dentro da parede medida no mapa; `undefined` = sem paleta (degradê por altura). */
export function coresDoEstadio(id: string, g: EstadioCompilado): CoresZonas | undefined {
  const p = PALETAS_ESTADIO[id];
  return p ? { piso: p.piso, parede: p.parede, topo: p.topo, interno: medirParede(g).interno } : undefined;
}
