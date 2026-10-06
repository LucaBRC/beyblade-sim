// claude---(estadio-arena)
// O estádio do beyblade-arena (D:\beyblade\acervo\referencias\beyblade-arena), uso local autorizado pelo dono.
// Geometria analítica em pipeline/alturas-arena.ts (PERFIL_ARENA, com a fonte de cada número) → arena.alturas.gerado.ts.
// Conversão de escala: no arena a borda está em r = 1 u e o bey tem raio ~0,106 u (src/sim/parts.ts:173-181); com o bey
// do dono de ~46 mm, 1 u = 217 mm. A grade já sai em mm reais com essa conversão, então a escala aqui é 1.
// Perfil: tigela parabólica de 33 mm (15° na borda, de SLOPE_ACCEL: src/sim/constants.ts:29), crista gaussiana de 2,5 mm
// em r = 178 mm (RIDGE_RADIUS 0,82 e RIDGE_WIDTH 0,11: constants.ts:42-43, physics.ts:30-45), parede de 28 mm acima
// da borda (render/stadium.ts:373) e 4 bolsos (constants.ts:33-39) de ±0,15 rad com soleira de 5 mm (BOLSOS_ARENA).
// Bolsos: só a geometria. O limiar de 0,7 u/s (constants.ts:39, physics.ts:649) não existe no sim; ver
// docs/agentes/estadio-arena-ligacao.md.
import { estadio, faixa, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { plastico } from './lab-padrao.ts';

const arena = (ref: string, nota: string) => fonte('design', `beyblade-arena ${ref}`, nota);

/**
 * claude---(estadio-arena) Os bolsos do arena, consertados só por geometria (decisão do dono, 04-10-2026): os ±0,26 rad
 * do beyblade-arena davam 10/20 partidas < 2 s. O gerador (pipeline/alturas-arena.ts, PERFIL_ARENA) usa o meio de cada
 * faixa; o pipeline não importa data/, então tests/pipeline/arena-soleira.test.ts confere os dois lados e o mapa gerado.
 * Fora do esquema do estádio (é dado de gerador, como a grade). claude---(soleira-ajuste) A soleira assada aqui é só o ponto
 * de partida: o ajuste em jogo é o campo `soleira` do estádio (abaixo, no catálogo como `estadios.arena.soleira`).
 */
export const BOLSOS_ARENA = {
  // degrau na boca do bolso, somado à rampa; sanidade Pegasus × L-Drago (20 sementes): 0 mm → 7/20 < 2 s na física,
  // 3 mm → arcade p50 13,5 s, 5 mm → 4/20 e p50 24,7 s (física), 15,9 s (arcade). Declive máximo da face no mapa: 1,26
  // com 5 mm, 1,47 com 6, 1,90 com 8; o teto √3 (normal da ponta a 60° da vertical, como a crista do bb10) fica perto de 7
  soleira: faixaMm(
    4, 6, fonte('design', 'trilha estadio-arena: src/tools/diag/arena-sanidade.ts', 'soleira de 5 mm: ritmo perto do bb10 (física p50 27 s, 4/20 < 2 s)')
  ),
  // meia-largura do bolso, rad: abaixo de ~0,11 (= asen(23/217), o raio do bey) o corpo não passa; 0,15 deixa ~0,04 de janela
  meiaLargura: faixa(
    0.13, 0.17, fonte('design', 'trilha estadio-arena: src/tools/diag/arena-sanidade.ts', 'POCKET_HALF_WIDTH 0,26 (constants.ts:33-39) estreitado para 0,15')
  ),
};

export default estadio({
  id: 'arena',
  nome: 'Arena (beyblade-arena)',
  alturas: 'arena',
  // o esquema só aceita medida com fonte real (design/estimativa pedem faixa): a grade sai em mm por construção, então o
  // fator 1 é do gerador; a conversão 1 u = 217 mm (design) mora em pipeline/alturas-arena.ts (MM_POR_U)
  escala: num(1.0, fonte('medicao', 'pipeline/alturas-arena.ts', 'a grade sai em mm reais; fator 1 por construção')),
  // EXIT_RADIUS 1,04 u: o bey sai 0,04 u = 8,7 mm além da face de dentro da parede. Aqui a margem conta da face de fora
  // (227 mm); o meio da faixa (6,4 mm, a mesma do bb10) põe o raio de fora em ~233 mm, já na descida da rampa do bolso
  // claude---(soleira-ajuste) soleira dos bolsos ajustável sem regerar o mapa: a compilação soma (valor − 5) × o perfil de 1 mm
  // (src/content/soleira.ts). Padrão 5 mm em data/tuning/estadio.ts (o meio da faixa seria 3,5). Teto 7: o declive máximo da
  // face no mapa vai a 1,47 com 6 mm e 1,90 com 8 (docs/agentes/estadio-arena-ligacao.md); acima de ~7 passa do √3
  soleira: faixaMm(
    0, 6,
    fonte(
      'design', 'trilha soleira-ajuste: pedido do dono (04-10-2026), subir ou descer a soleira',
      '0 = sem soleira (7/20 < 2 s na física); teto 6 mm: declive medido 1,47 (limite √3 = 1,73); 7 mm não foi medido'
    )
  ),
  margemFora: faixaMm(2.8, 10, arena('src/sim/constants.ts:19', 'EXIT_RADIUS 1,04: centro do bey além da borda + margem')),
  // o mesmo plástico do BB-10 (lab-padrao.ts exporta as mesmas faixas de bb10.ts)
  contato: plastico,
});
