// claude---(crista-ressalto)
// A Tornado Ridge: relevo anelar que o mapa de altura do dump não traz. Entra somado na compilação do estádio.

/** Ressalto: subida curta por dentro, descida longa por fora. Forma provável pela Beywiki (foto, diagrama), sem medida. */
export interface RessaltoMm {
  /** raio do pico da crista */
  readonly raio: number;
  /** altura do pico acima do chão */
  readonly altura: number;
  /** largura da subida, do lado do centro */
  readonly flancoDentro: number;
  /** largura da descida, do lado de fora; ≥ 1,5·altura/declive da tigela para não haver vale */
  readonly flancoFora: number;
}

/** smoothstep 3s² − 2s³: liso nas pontas, só + − × ÷ (sem cos: determinismo entre navegadores). */
const suave = (s: number): number => s * s * (3 - 2 * s);

export function relevoRessalto(r: number, c: RessaltoMm): number {
  const d = r - c.raio;
  if (d <= -c.flancoDentro || d >= c.flancoFora) return 0;
  return d < 0 ? c.altura * suave(1 + d / c.flancoDentro) : c.altura * suave(1 - d / c.flancoFora);
}
