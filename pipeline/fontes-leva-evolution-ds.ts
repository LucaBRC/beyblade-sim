// claude---(leva-evolution-ds)
// Peças de outros jogos que o jogo não tinha: Beyblade Evolution (3DS, TMR: mm, origem no eixo de giro, como o dump), DS Metal Fight / Metal Fusion /
// Metal Masters / Bakushin Susanow (TMR: unidade arbitrária do jogo) e Beyblade Battles (mobile, unidade arbitrária). Os ids das malhas de DS e de
// mobile levam o sufixo `-ds`/`-mobile` (não se confundem com as do dump). Origem: acervo/rips-jogos/.
import { limites, transformar } from './malha.ts';
import type { Malha } from './malha.ts';
import type { Fonte } from './fontes.ts';

const EVO = 'rips-jogos/3ds_beyblade-evolution/modelos';
const evo = (id: string, pasta: string, arquivo: string, extra: Partial<Fonte> = {}): Fonte => ({ id, origem: `${EVO}/${pasta}/${arquivo}.obj`, ...extra });

/**
 * Escala uniforme em torno do eixo (a origem do OBJ, que nas rodas do DS cai a ≤ 0,04 unidade do centro da caixa) e fundo da peça em y = 0.
 * Escala e translação juntas: o `baseNoZero` calcularia o yMin da malha crua, sem a escala.
 */
export const escalada = (mmPorUnidade: number) => (m: Malha): Malha => {
  const y0 = limites(m.triangulos).min[1] * mmPorUnidade;
  return transformar(m, (x, y, z) => [x * mmPorUnidade, y * mmPorUnidade - y0, z * mmPorUnidade]);
};

/** Roda do DS (clear wheel e roda de metal fundidas numa malha só): mm por unidade = raio máximo da roda do jogo ÷ raio máximo da malha (vértices em x, z). */
const ds = (id: string, pasta: string, arquivo: string, mmPorUnidade: number): Fonte => ({
  id, origem: `rips-jogos/${pasta}/${arquivo}.obj`, preparar: escalada(mmPorUnidade),
});
const MFB = 'ds_metal-fight-beyblade-jpn/modelos';
const BAK = 'ds_bakushin-susanow-attacks-jpn/modelos';
const mobile = (id: string, pasta: string, arquivo: string, mmPorUnidade: number): Fonte => ds(
  id, `mobile_beyblade-battles/modelos/${pasta}`, arquivo, mmPorUnidade
);

// Fator médio das 8 rodas do DS Metal Fight com par no jogo (11,775 a 13,157 mm/unidade, desvio ~0,4): a das sem par (Disaster, Ancient, Big, Mac, 320, Yen)
export const MM_POR_UNIDADE_DS = 12.52;

export const FONTES_LEVA_EVOLUTION_DS: readonly Fonte[] = [
  // Evolution (3DS): Warrior Wheels (Synchrome, a peça de metal; o OBJ se chama CW_), Stone Face Byakko, Beelzeb (ER e face), SD160 e PF
  evo('mw-byakko', '356523_Warrior_Wheels_Byakko', 'CW_Byakko', { preparar: escalada(1) }), // y −2,49 a 6,70 no OBJ cru: só a translação em y
  evo('mw-fenrir', '356524_Warrior_Wheels_Fenrir', 'CW_Fenrir', { preparar: escalada(1) }),
  evo('mw-garudas', '356525_Warrior_Wheels_Garudas', 'CW_Garuda', { preparar: escalada(1) }),
  evo('fo-byakko', '356536_Stone_Faces_Byakko', 'Test'),
  evo('cw-beelzeb', '461112_Energy_Rings_Beelzeb', 'Beelzeb'),
  evo('fo-beelzeb', '461113_Face_Bolts_Beelzeb', 'FO_Beelzeb'),
  evo('tr-sd160', '509244_Spin_Track_SD160', 'SD160'),
  evo('bo-pf', '509245_Performance_Tip_PF', 'PF'),
  // Beyblade Battles (mobile): os ERs são as mesmas formas dos CW_ do dump, em outra escala (razão dos raios e das alturas com o dump)
  mobile('cw-jupiter-mobile', '512764_Energy_Ring_Jupiter', 'Jupiter', 25.0), // CW_Jupiter r 19,013 / 0,760 = 25,02; h 8,471 / 0,339 = 24,99
  mobile('cw-striker-mobile', '512767_Energy_Ring_Striker', 'Striker', 25.0), // CW_Striker r 18,968 / 0,760 = 24,96; h 9,025 / 0,360 = 25,07
  mobile('cw-destructor-mobile', '512789_Energy_Ring_Destructor', 'Destructor', 24.7), // CW_Destructor r 25,083 / 1,015 = 24,71; h 9,477 / 0,383 = 24,74
  // DS Metal Fight (JPN): rodas fundidas, na escala da roda de metal do jogo que o bey usa (raio máximo, dados geometria em data/geometria)
  ds('mw-aquario-ds', `${MFB}/345721_Wheels_Aquario`, 'Aquario', 12.138), // mw-storm 22,903 / 1,887
  ds('mw-virgo-ds', `${MFB}/350040_Wheels_Virgo`, 'Virgo', 11.775), // mw-earth 23,045 / 1,957
  ds('mw-pegasus-ds', `${MFB}/355749_Wheels_Pegasus/Pegasus`, 'Pegasus', 12.689), // mw-storm 22,903 / 1,805
  ds('mw-bull-ds', `${MFB}/355750_Wheels_Bull/Bull`, 'Bull', 13.157), // mw-dark 23,038 / 1,751
  ds('mw-sagittario-ds', `${MFB}/355751_Wheels_Sagittario/Sagittario`, 'Sagittario', 12.609), // mw-flame 24,019 / 1,905
  ds('mw-quetzalcoatl-ds', `${MFB}/355752_Wheels_Quetzalcoatl/Quetzalcoatl`, 'Quetzacoatl', 12.821), // mw-death 23,565 / 1,838
  ds('mw-pisces-ds', `${MFB}/463584_Wheels_Pisces`, 'Pisces', 12.327), // mw-thermal 24,000 / 1,947
  ds('mw-leone-ds', `${MFB}/506365_Wheels_Leone`, 'Leone', 12.637), // mw-rock 23,000 / 1,820
  ds('fo-cancer-ds', `${MFB}/463594_Face_Bolt_Cancer`, 'Cancer', MM_POR_UNIDADE_DS),
  // DS Metal Fusion, Metal Masters e Bakushin Susanow Attacks: sem roda par no jogo, o fator médio
  ds('mw-disaster-ds', 'ds_metal-fusion-cyber-pegasus/modelos/350075_Fusion_Wheels_Disaster', 'Disaster', MM_POR_UNIDADE_DS),
  ds('mw-ancient-ds', 'ds_metal-masters-big-bang-bladers/modelos/350041_Fusion_Wheels_Ancient', 'Ancient', MM_POR_UNIDADE_DS),
  ds('mw-big-ds', `${BAK}/346440_Fusion_Wheels_Big`, 'big', MM_POR_UNIDADE_DS),
  ds('fo-mac-ds', `${BAK}/350070_Face_Bolts_Mac`, 'FaceBolt MC', MM_POR_UNIDADE_DS),
  ds('cw-mac-ds', `${BAK}/350071_Energy_Rings_Mac`, 'Mac', MM_POR_UNIDADE_DS),
  ds('tr-320-ds', `${BAK}/350073_Spin_Tracks_320`, '320', MM_POR_UNIDADE_DS),
  ds('bo-yen-ds', `${BAK}/350072_Performance_Tips_Yen`, 'Yen', MM_POR_UNIDADE_DS),
];
