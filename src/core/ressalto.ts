// claude---(crista-normal)
// O relevo da Tornado Ridge (ressalto anelar) e a derivada radial, só + − × ÷. Usado na compilação (content, somado na
// grade) e no chão (sim, altura e normal exatas na crista, mais estreita que a grade de 1 mm). Mesma unidade em r e em c.

export interface Ressalto {
  /** raio do pico */
  readonly raio: number;
  /** altura do pico acima do chão */
  readonly altura: number;
  /** largura da subida, do lado do centro */
  readonly flancoDentro: number;
  /** largura da descida, do lado de fora */
  readonly flancoFora: number;
}

/** Valor e derivada radial; o chamador reaproveita o objeto (caminho quente sem alocação). */
export interface RelevoComDerivada { valor: number; deriv: number }

/** smoothstep s = 3u² − 2u³ (s' = 6u(1 − u)): subida em u = 1 + d/flancoDentro, descida em u = 1 − d/flancoFora. */
export function relevoRessalto(r: number, c: Ressalto, out: RelevoComDerivada): RelevoComDerivada {
  const d = r - c.raio;
  if (d <= -c.flancoDentro || d >= c.flancoFora) { out.valor = 0; out.deriv = 0; return out; }
  if (d < 0) {
    const u = 1 + d / c.flancoDentro;
    out.valor = c.altura * (u * u * (3 - 2 * u));
    out.deriv = (c.altura * 6 * u * (1 - u)) / c.flancoDentro;
  } else {
    const u = 1 - d / c.flancoFora;
    out.valor = c.altura * (u * u * (3 - 2 * u));
    // (u − 1) = −(1 − u) exato em IEEE; escrito assim, o pico (u = 1) dá +0, não −0
    out.deriv = (c.altura * 6 * u * (u - 1)) / c.flancoFora;
  }
  return out;
}
