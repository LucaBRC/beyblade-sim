// claude---(estadio-arena)
// Mapa de altura do estádio do beyblade-arena (D:\beyblade\acervo\referencias\beyblade-arena), em mm reais:
// tigela parabólica + crista gaussiana + parede com 4 bolsos de saída. Analítico, no mesmo formato do bb10
// (data/estadios/arena.alturas.gerado.ts). As transcendentais ficam aqui no pipeline: o content só decodifica.
import { codificarUint16, desfocar } from './estadio.ts';
import type { AlturasGeradas } from '../src/content/formatos-gerados.ts';
import { perfilSoleiraGerado } from './soleira-arena.ts'; // claude---(soleira-ajuste)

export const ORIGEM_ARENA = 'beyblade-arena src/sim/constants.ts:17-44 + src/sim/physics.ts:30-45 + src/render/stadium.ts:373';
export const GRADE_ARENA = { n: 501, passo: 1, origem: -250 };
export const SIGMA_MM = 1.5; // claude---(soleira-ajuste) exportado; o mesmo desfoque do bb10 (pipeline/alturas-bb10.ts)
const UNIDADE_MM = 0.01;

/**
 * Escala: no arena a borda está em r = 1 u e o bey tem raio 0,0988 a 0,1144 u (média ~0,106, sim/parts.ts:173-181).
 * Com o bey do dono de ~46 mm (raio 23 mm), 1 u = 23 / 0,106 ≈ 217 mm: bey/parede = 0,106 como lá.
 */
export const MM_POR_U = 217;

/** Números do estádio em mm (padrão = meio da faixa de design). Cada um com a fonte no arena. */
export const PERFIL_ARENA = {
  /** face de dentro da parede = STADIUM_RADIUS 1,0 u (constants.ts:17) × 217 */
  raio: 217,
  /**
   * Profundidade da tigela na borda. Vem da física, não do desenho: SLOPE_ACCEL = 12·r u/s² (constants.ts:29,
   * physics.ts:41) × 0,217 m/u = 2,60 m/s² na borda = g·sen θ ⇒ θ = 15,4°. A parábola sozinha (2·D/R = 0,304) dá 16,9°;
   * o flanco de fora da crista tira ~2°, e D = 33 mm deixa ~15° a 3 mm da parede. O BOWL_DEPTH = 0,2 u do desenho
   * (43 mm) daria ~22°. Faixa de design: 31 a 35 mm (14,4° a 16,0°).
   */
  profundidade: 33,
  /** RIDGE_RADIUS 0,82 u (constants.ts:42) */
  raioCrista: 0.82 * 217,
  /** RIDGE_WIDTH 0,11 u (constants.ts:43), na mesma forma exp(−d²) de physics.ts:33 */
  larguraCrista: 0.11 * 217,
  /**
   * Altura da crista: 2,5 mm (faixa de design 2 a 3). O arena tem duas cristas que não batem:
   * - o desenho (physics.ts:34) põe 0,035 u, 17,5% da profundidade: 5,8 mm aqui achatariam a faixa de fora (rampa de 3°
   *   em r = 194 mm, onde o bey anda encostado na parede);
   * - a física (physics.ts:43) é RIDGE_STRENGTH = 5 com sinal de poço, que atrai para r = 0,82: potencial de
   *   5·0,11/2 = 0,275 u²/s² = 1,3 mm de altura equivalente, mas como sulco.
   * Uma crista de verdade (relevo) entre os 1,3 mm da física e a Tornado Ridge do BB-10 (2,12 mm, bb10.ts). Sem vale
   * atrás dela enquanto 0,86·A/w < declive da parábola no flanco (≈ 0,26): A < 6,3 mm.
   */
  alturaCrista: 2.5,
  /** rimHeight 0,13 u acima da borda (render/stadium.ts:373) */
  alturaParede: 0.13 * 217,
  /** o arena desenha a parede sem espessura; 10 mm é escolha de design (faixa 8 a 12) */
  espessuraParede: 10,
  /**
   * POCKET_COUNT 4, POCKET_OFFSET π/4 (constants.ts:33-39). claude---(estadio-arena) A meia-largura é o meio da faixa
   * de `BOLSOS_ARENA.meiaLargura` (data/estadios/arena.ts; o teste tests/pipeline/arena-soleira.test.ts confere):
   * o POCKET_HALF_WIDTH 0,26 rad do arena dava ring-out fácil demais.
   */
  bolsos: { numero: 4, fase: Math.PI / 4, meiaLargura: 0.15 },
  /** no bolso, a rampa desce da borda até 0 em 15 mm (design): no meio da parede fica abaixo de 50% do topo */
  rampaBolso: 15,
  /**
   * claude---(estadio-arena) Soleira: degrau na boca do bolso, somado à rampa a partir da face de dentro da parede.
   * Altura = meio da faixa de `BOLSOS_ARENA.soleira` (data/estadios/arena.ts). Forma (design, fixa), em u = r − raio:
   * sobe em smoothstep de −`subida` a 0 (ainda dentro da tigela, só no setor do bolso), fica no topo até `topo` e desce em
   * smoothstep até `fim`. Acaba antes do anel onde o compilador mede as saídas (meio da parede, 222 mm), para o bolso
   * continuar medido como saída (altura ali < metade do topo da parede).
   */
  soleira: { altura: 5, subida: 3, topo: 1, fim: 4 },
} as const;

const P = PERFIL_ARENA;

/** Perfil radial da tigela com a crista, mm (vale até a face de dentro da parede). */
export function perfilTigela(r: number): number {
  const d = (r - P.raioCrista) / P.larguraCrista;
  return P.profundidade * (r / P.raio) ** 2 + P.alturaCrista * Math.exp(-d * d);
}

/** Declive da tigela em r (analítico). */
export function decliveTigela(r: number): number {
  const d = (r - P.raioCrista) / P.larguraCrista;
  return (2 * P.profundidade * r) / P.raio ** 2 - (2 * P.alturaCrista * d * Math.exp(-d * d)) / P.larguraCrista;
}

/** O ângulo (rad, de +x para +z) cai num bolso? */
export function noBolso(angulo: number): boolean {
  const passo = (2 * Math.PI) / P.bolsos.numero;
  let d = (angulo - P.bolsos.fase) % passo;
  if (d < 0) d += passo;
  return Math.min(d, passo - d) <= P.bolsos.meiaLargura;
}

const suave = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** claude---(estadio-arena) Relevo da soleira, mm, a u mm além da face de dentro da parede. */
export function relevoSoleira(u: number): number {
  const s = P.soleira;
  if (u <= s.topo) return s.altura * suave(1 + u / s.subida);
  return s.altura * (1 - suave((u - s.topo) / (s.fim - s.topo)));
}

/** Rampa do bolso, r ≥ raio: a tigela segue com o mesmo declive e desce suave até 0 (smoothstep), mais a soleira. */
function rampaBolso(r: number): number {
  const u = r - P.raio;
  if (u >= P.rampaBolso) return 0;
  return (perfilTigela(P.raio) + decliveTigela(P.raio) * u) * (1 - suave(u / P.rampaBolso)) + relevoSoleira(u); // claude---(estadio-arena)
}

/** Altura analítica em (x, z), mm, antes do desfoque. Fora do estádio: 0 (o tampo da mesa). */
export function alturaArena(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const bolso = noBolso(Math.atan2(z, x));
  if (r <= P.raio) return perfilTigela(r) + (bolso ? relevoSoleira(r - P.raio) : 0); // claude---(estadio-arena) soleira
  if (bolso) return rampaBolso(r);
  if (r <= P.raio + P.espessuraParede) return perfilTigela(P.raio) + P.alturaParede;
  return 0;
}

export function gerarAlturasArena(): { dados: AlturasGeradas; alturas: Float64Array } {
  const { n, passo, origem } = GRADE_ARENA;
  const bruta = new Float64Array(n * n);
  for (let iz = 0; iz < n; iz++) {
    for (let ix = 0; ix < n; ix++) bruta[iz * n + ix] = alturaArena(origem + ix * passo, origem + iz * passo);
  }
  const alturas = desfocar(bruta, n, SIGMA_MM / passo);
  const dados: AlturasGeradas = {
    id: 'arena',
    origem: ORIGEM_ARENA,
    n,
    passoMm: passo,
    origemMm: origem,
    unidadeMm: UNIDADE_MM,
    sigmaMm: SIGMA_MM,
    malhas: [],
    base64: codificarUint16(alturas, UNIDADE_MM),
    soleira: perfilSoleiraGerado(), // claude---(soleira-ajuste) o ajuste estadios.arena.soleira sem regerar o mapa
  };
  return { dados, alturas };
}
