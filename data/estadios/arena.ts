// claude---(estadio-arena)
// O estádio do beyblade-arena (D:\beyblade\acervo\referencias\beyblade-arena), uso local autorizado pelo dono.
// Geometria analítica em pipeline/alturas-arena.ts (PERFIL_ARENA, com a fonte de cada número) → arena.alturas.gerado.ts.
// Conversão de escala: no arena a borda está em r = 1 u e o bey tem raio ~0,106 u (src/sim/parts.ts:173-181); com o bey
// do dono de ~46 mm, 1 u = 217 mm. A grade já sai em mm reais com essa conversão, então a escala aqui é 1.
// Perfil: tigela parabólica de 33 mm (15° na borda, de SLOPE_ACCEL: src/sim/constants.ts:29), crista gaussiana de 2,5 mm
// em r = 178 mm (RIDGE_RADIUS 0,82 e RIDGE_WIDTH 0,11: constants.ts:42-43, physics.ts:30-45), parede de 28 mm acima
// da borda (render/stadium.ts:373) e 4 bolsos de ±0,26 rad (constants.ts:33-39).
// Bolsos: só a geometria. O limiar de 0,7 u/s (constants.ts:39, physics.ts:649) não existe no sim; ver
// docs/agentes/estadio-arena-ligacao.md.
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { plastico } from './lab-padrao.ts';

const arena = (ref: string, nota: string) => fonte('design', `beyblade-arena ${ref}`, nota);

export default estadio({
  id: 'arena',
  nome: 'Arena (beyblade-arena)',
  alturas: 'arena',
  // o esquema só aceita medida com fonte real (design/estimativa pedem faixa): a grade sai em mm por construção, então o
  // fator 1 é do gerador; a conversão 1 u = 217 mm (design) mora em pipeline/alturas-arena.ts (MM_POR_U)
  escala: num(1.0, fonte('medicao', 'pipeline/alturas-arena.ts', 'a grade sai em mm reais; fator 1 por construção')),
  // EXIT_RADIUS 1,04 u: o bey sai 0,04 u = 8,7 mm além da face de dentro da parede. Aqui a margem conta da face de fora
  // (227 mm); o meio da faixa (6,4 mm, a mesma do bb10) põe o raio de fora em ~233 mm, já na descida da rampa do bolso
  margemFora: faixaMm(2.8, 10, arena('src/sim/constants.ts:19', 'EXIT_RADIUS 1,04: centro do bey além da borda + margem')),
  // o mesmo plástico do BB-10 (lab-padrao.ts exporta as mesmas faixas de bb10.ts)
  contato: plastico,
});
