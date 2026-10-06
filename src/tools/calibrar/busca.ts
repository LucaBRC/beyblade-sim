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
  const avaliar = (x: number): number => {
    const p = f(x);
    avaliacoes++;
    if (p < melhor.perda) melhor = { x, perda: p };
    return p;
  };
  const g = (u: number): number => avaliar(volta(u));
  // claude---(calibrar-pontas) o início entra EXATO: exp(log(x)) muda a última casa, e o sim é caótico nela
  if (inicio !== undefined) avaliar(inicio);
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

// claude---(calibrar-paralelo)
/**
 * Mesma busca de `secaoAurea`, com f assíncrona. Os pontos que não dependem uns dos outros (o início e
 * os dois primeiros) são lançados juntos; os resultados entram na ordem da versão serial, então a
 * sequência de decisões e o melhor ponto são idênticos.
 */
export async function secaoAureaAsync(f: (x: number) => Promise<number>, a: number, b: number, iteracoes: number, inicio?: number): Promise<Resultado> {
  const log = a > 0 && b / a > 10;
  const ida = (x: number) => (log ? Math.log(x) : x);
  const volta = (u: number) => (log ? Math.exp(u) : u);
  let lo = ida(a), hi = ida(b);
  let melhor = { x: inicio ?? volta((lo + hi) / 2), perda: Infinity };
  let avaliacoes = 0;
  const lancar = (u: number) => { const x = volta(u); return { x, p: f(x) }; };
  const registrar = async (e: { x: number; p: Promise<number> }): Promise<number> => {
    const p = await e.p;
    avaliacoes++;
    if (p < melhor.perda) melhor = { x: e.x, perda: p };
    return p;
  };
  let u1 = hi - PHI * (hi - lo), u2 = lo + PHI * (hi - lo);
  const e0 = inicio !== undefined ? { x: inicio, p: f(inicio) } : null, e1 = lancar(u1), e2 = lancar(u2); // claude---(calibrar-pontas) início exato
  if (e0) await registrar(e0);
  let f1 = await registrar(e1), f2 = await registrar(e2);
  for (let i = 0; i < iteracoes; i++) {
    if (f1 <= f2) { hi = u2; u2 = u1; f2 = f1; u1 = hi - PHI * (hi - lo); f1 = await registrar(lancar(u1)); }
    else { lo = u1; u1 = u2; f1 = f2; u2 = lo + PHI * (hi - lo); f2 = await registrar(lancar(u2)); }
  }
  return { ...melhor, avaliacoes };
}
