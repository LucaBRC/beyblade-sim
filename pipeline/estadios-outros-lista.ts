// claude---(leva-estadios-outros)
// Os estádios fora do dump do 3DS: fonte, unidade e eixo da tigela de cada um (a conversão está em estadios-outros.ts).
// Âncora comum: a tigela de jogo do BB-10 do dump tem Ø 330 mm (o `interno` medido do bb10 e dos dump-bb*, tabela de data/estadios/LEIA-ME.md).
import type { EstadioOutros } from './estadios-outros.ts';

const DS = 'rips-jogos/ds_metal-fusion-cyber-pegasus/modelos';
const TIGELA_MM = 330;
/**
 * DS: as malhas estão em unidades do jogo (sem unidade conhecida), e cada fase tem o seu fator. O fator põe a borda da tigela (o raio onde ela encontra a
 * parede) em Ø 330 mm: mm/unidade = 330 ÷ (2·r). Conferência independente, medida nos mapas: a tigela sai com 30 a 37 mm de fundo em 4 das 5 fases
 * (BB-10 real: 3 cm, Beywiki/Fandom) e a parede com 25 a 26 mm acima da borda em 3 delas (Ice: 44 mm; Dead or Alive: sem plataforma), sem ajuste a isso.
 */
const dsMm = (rBorda: number): number => TIGELA_MM / (2 * rBorda);
const ds = (pasta: string, arq: string, rBorda: number, centro: readonly [number, number] = [0, 0]): EstadioOutros['fonte'] =>
  ({ arquivo: `${DS}/${pasta}/${arq}`, formato: 'obj', altura: 'y', centro, mmPorUnidade: dsMm(rBorda) });

const TH = 'malhas-imprimiveis';
/** fator de projeto dos dois hexágonos do Thingiverse (1 = tamanho do arquivo); ver o comentário dos dois */
const K_HEXAGONO = 1.32;

export const ESTADIOS_OUTROS: readonly EstadioOutros[] = [
  // DS (Beyblade: Metal Fusion, Nintendo DS; The Models Resource 294093 a 294097). r da borda = raio mínimo do topo da parede (ou do aro da tigela)
  // Normal: o eixo da tigela está em z = −0,0745 (a caixa da malha e os anéis do piso concordam); os outros estão na origem (≤ 0,005)
  { id: 'ds-normal', fonte: ds('294093_Stages_Normal/Normal', 'Stage 1 complete.obj', 1.3569, [0, -0.0745]), raio: 295 },
  { id: 'ds-gravel', fonte: ds('294096_Stages_Gravel/Gravel', 'Gravel.obj', 0.8113), raio: 280 },
  { id: 'ds-ice', fonte: ds('294097_Stages_Ice/ice', 'ice.obj', 1.2885), raio: 325 },
  // Tournament: a tigela é o `lambert2` (vermelho) e a parede o anel de r 0,724 a 0,855; os outros têm a ordem contrária
  { id: 'ds-tournament', fonte: ds('294095_Stages_Tournament/Tournament', 'tournament.obj', 0.7241), raio: 330 },
  // Dead or Alive: o aro da tigela (r 1,568, y 0,64) é a borda; a cerca verde translúcida (r 2,03 a 2,07) entra como parede de fora
  { id: 'ds-dead-or-alive', fonte: ds('294094_Stages_Dead_or_Alive/Dead or Alive', 'Dead or alive.obj', 1.568), raio: 300 },

  // Thingiverse (STL, z para cima). Hexágono: BeyStadium.stl (2660890) é DUPLICATA do Fixed (mesmos 177 vértices do Fixed dentro dos 259 dele; cobertura
  // igual e Δ de altura ≤ 0,1 unidade (0,098 na grade de 1 mm)), então só o BeyStadium_Fixed (3340304) entra. O FlatBottom (3340374) tem o mesmo contorno mas
  // OUTRO fundo
  // (centro plano e tigela mais funda: o ajuste linear do fundo dos dois deixa resíduo de 25 mm), por isso não é duplicata e entra à parte.
  // Fixed: 27,73 × 24,35 "unidades"; o FlatBottom, mesmo hexágono em mm, tem 303,95 × 266,98: razão 10,961 (303,95/27,73) em planta, aplicada também às alturas
  // (fator uniforme: o FlatBottom, de outro fundo, não confirma a altura). Escala de PROJETO K_HEXAGONO = 1,32 sobre as duas, de propósito: em mm reais (304 mm
  // de ponta a
  // ponta, tigela de Ø interno 249 mm) o duelo normal (lançamentos em ±120 mm) termina por ring-out em 0,14 a 0,20 s; com 1,32 a tigela fica em Ø ~330 (a do
  // BB-10), o
  // hexágono em ~402 mm de ponta a ponta (o BB-10 real: 446) e o duelo dura 0,4 a 1,7 s, como no BB-10 (0,5 a 1,05 s). Para o tamanho real: K_HEXAGONO = 1.
  {
    id: 'hexagono-fixed',
    fonte: {
      arquivo: `${TH}/thingiverse-3340304-beyblade-metal-fight-hexagon-stadium/BeyStadium_Fixed.stl`, formato: 'stl', altura: 'z', centro: [0, 0.102],
      mmPorUnidade: K_HEXAGONO * 303.95 / 27.73
    },
    raio: 215
  },
  // FlatBottom: já em mm (304 mm de ponta a ponta); o eixo é o centro da caixa do hexágono (54,50; 121,41)
  {
    id: 'hexagono-flatbottom',
    fonte: {
      arquivo: `${TH}/thingiverse-3340374-beyblade-metal-fight-hexagon-stadium-2/BeyStadium_Fixed_FlatBottom.stl`, formato: 'stl', altura: 'z',
      centro: [54.502, 121.414], mmPorUnidade: K_HEXAGONO
    },
    raio: 215
  },
  // Pigworthy (4150726): só o disco central de Ø 181,99 mm (o estádio inteiro, em peças, tem 470 mm; as outras peças não foram baixadas). Em mm reais o disco
  // não cabe no lançamento dos duelos (±120 mm do centro, raio de fora ~97 mm): escala de projeto 330/181,99 = 1,813 (Ø 330 como a tigela do BB-10)
  {
    id: 'pigworthy-centro',
    fonte: {
      arquivo: `${TH}/thingiverse-4150726-beyblade-stadium/Bey_Stadium2_Center.stl`, formato: 'stl', altura: 'z', centro: [0, 0],
      mmPorUnidade: TIGELA_MM / 181.99
    },
    raio: 175
  },
  // Caneruyank (4257097): 2826,37 × 2646,16 × 543,93 "unidades"; palpite de unidade: o octógono com largura de 372 mm (Burst Beystadium Standard
  // Type: 37,2 cm com as barreiras, WBO/Beyblade Wiki) dá 0,1316 mm/unidade e 71,6 mm de altura total (a ficha cita 7 cm de cobertura). Centro = o do piso
  // plano
  {
    id: 'caneruyank-octogono',
    fonte: {
      arquivo: `${TH}/thingiverse-4257097-beyblade-stadium/Beyblade_Stadium_.stl`, formato: 'stl', altura: 'z', centro: [2513.19, 4728.85],
      mmPorUnidade: 372 / 2826.37
    },
    raio: 215
  },

  // Burst custom (Tinkercad do dono, z para cima, mm): 200 × 200 × 19 mm, 2 `o` (obj_0, obj_1) e 5 `g` (um por cor), NÃO 7 objetos. A placa de 200 mm é a
  // base com 4 abas de canto (group_0_12568524, z 1 a 7 mm, fora da tigela): fica de fora. Escala 372/200 = 1,86 (Ø externo do Standard Type, 37,2 cm)
  {
    id: 'burst-custom',
    fonte: {
      arquivo: 'assets-usuario/downloads-2026-10-03/Custom BeyBlade Burst Stadium/tinker.obj', formato: 'obj', separarPor: 'g', fora: ['group_0_12568524'],
      altura: 'z', centro: [0, 0], mmPorUnidade: 372 / 200
    },
    raio: 185
  },
];
