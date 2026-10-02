// claude---(calibrar-busca)
// Busca de um parâmetro por seção áurea, determinística, dentro da faixa [a, b]. Em escala log quando
// a faixa é positiva e larga (atrito e arrasto variam em décadas). Guarda o melhor ponto avaliado.

const PHI = (Math.sqrt(5) - 1) / 2;

export interface Resultado { readonly x: number; readonly perda: number; readonly avaliacoes: number }

/**
 * Minimiza f em [a, b] com `iteracoes` cortes. `inicio` (o valor atual) entra na disputa: a busca nunca
 * devolve um ponto pior do que ele.
 */
export function secaoAurea(f: (x: number) => number, a: number, b: number, iteracoes: number, inicio?: number): Resultado {
  const log = a > 0 && b / a > 10;
  const ida = (x: number) => (log ? Math.log(x) : x);
  const volta = (u: number) => (log ? Math.exp(u) : u);
  let lo = ida(a), hi = ida(b);
  let melhor = { x: inicio ?? volta((lo + hi) / 2), perda: Infinity };
  let avaliacoes = 0;
  const g = (u: number): number => {
    const x = volta(u);
    const p = f(x);
    avaliacoes++;
    if (p < melhor.perda) melhor = { x, perda: p };
    return p;
  };
  if (inicio !== undefined) g(ida(inicio));
  let u1 = hi - PHI * (hi - lo), u2 = lo + PHI * (hi - lo);
  let f1 = g(u1), f2 = g(u2);
  for (let i = 0; i < iteracoes; i++) {
    if (f1 <= f2) { hi = u2; u2 = u1; f2 = f1; u1 = hi - PHI * (hi - lo); f1 = g(u1); }
    else { lo = u1; u1 = u2; f1 = f2; u2 = lo + PHI * (hi - lo); f2 = g(u2); }
  }
  return { ...melhor, avaliacoes };
}

/** Perda de uma medida contra a faixa: 0 dentro; fora, o quadrado do log da razão até a borda. */
export function perdaFaixa(valor: number, min: number, max: number): number {
  if (valor >= min && valor <= max) return 0;
  const borda = valor < min ? min : max;
  return Math.log(Math.max(valor, 1e-9) / borda) ** 2;
}
