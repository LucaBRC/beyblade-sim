// claude---(estadio-real)
// A Tornado Ridge: relevo anelar que o mapa de altura do dump não traz. Entra somado na compilação do estádio.

/** Parâmetros da crista em mm (os do dado, já resolvidos com o tuning). */
export interface CristaMm {
  /** raio do centro da crista */
  readonly raio: number;
  /** altura do pico acima do chão */
  readonly altura: number;
  /** largura da base (de borda a borda) */
  readonly largura: number;
}

/**
 * Cosseno elevado: h(d) = A · (1 + cos(2π·d / L)) / 2 para |d| < L/2, d = r − raio; zero fora.
 * O perfil da seção é SUPOSIÇÃO: a fonte só dá o diâmetro (25 cm) e a altura (2,12 mm); a forma não foi achada.
 * O cosseno elevado é liso (sem quina para o contato prender) e tem pico de altura A exatamente em d = 0.
 */
export function relevoCrista(r: number, c: CristaMm): number {
  const d = r - c.raio;
  if (Math.abs(d) >= c.largura / 2) return 0;
  return (c.altura * (1 + Math.cos((2 * Math.PI * d) / c.largura))) / 2;
}
