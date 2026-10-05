// claude---(calibrar-pontas)
// Busca de um x (o raioGiro de uma ponta) que ponha uma medida (o tempo solo, mediana das sementes) dentro de uma faixa,
// sabendo que a medida CAI quando x sobe (a sonda de raioGiro mín/máx confirmou nas 9 pontas medidas). Secante no log
// (tempo ~ raioGiro^k), presa num intervalo que sempre contém a resposta; mira a média geométrica da faixa.
// Os pontos avaliados são exatos (o início e as bordas da faixa entram como estão: o sim é caótico na última casa).

export interface Ponto { readonly x: number; readonly valor: number }
export type Motivo = 'dentro' | 'piso' | 'teto' | 'limite';
export interface ResultadoFaixa {
  readonly x: number;
  readonly valor: number;
  /** dentro: achou; piso/teto: nem a borda da faixa de x alcança (piso = curto demais mesmo no x mínimo); limite: acabaram as avaliações */
  readonly motivo: Motivo;
  readonly pontos: readonly Ponto[];
}

/** maior fator de mudança de x numa avaliação */
export const PASSO_MAX = 3;

/** distância em log de v até a faixa [min, max] (0 dentro) */
const fora = (v: number, min: number, max: number) => (v < min ? Math.log(min / v) : v > max ? Math.log(v / max) : 0);

export async function buscarNaFaixa(
  medir: (x: number) => Promise<number>,
  faixaX: { readonly min: number; readonly max: number },
  alvo: { readonly min: number; readonly max: number },
  inicio: number,
  maxAvaliacoes = 6,
  inclinacao = -0.3,
): Promise<ResultadoFaixa> {
  const meta = Math.log(Math.sqrt(alvo.min * alvo.max));
  const pontos: Ponto[] = [];
  // o x da resposta fica entre xLo e xHi; as bordas da faixa de x ainda não avaliadas valem como candidatas
  let xLo = faixaX.min, xHi = faixaX.max;
  const melhor = () => pontos.reduce((a, p) => (fora(p.valor, alvo.min, alvo.max) < fora(a.valor, alvo.min, alvo.max) ? p : a));
  const fim = (motivo: Motivo): ResultadoFaixa => ({ ...melhor(), motivo, pontos });
  const avaliado = (x: number) => pontos.some((p) => p.x === x);

  let x = inicio;
  for (;;) {
    const valor = await medir(x);
    pontos.push({ x, valor });
    if (valor >= alvo.min && valor <= alvo.max) return fim('dentro');
    // longo demais: a resposta está acima de x; curto demais: abaixo
    if (valor > alvo.max) xLo = Math.max(xLo, x); else xHi = Math.min(xHi, x);
    if (valor > alvo.max && x >= faixaX.max) return fim('teto');
    if (valor < alvo.min && x <= faixaX.min) return fim('piso');
    if (pontos.length >= maxAvaliacoes) return fim('limite');

    // secante pelos dois últimos pontos (se a inclinação for a esperada, negativa); senão a inclinação padrão
    const [p1, p2] = pontos.slice(-2);
    const k = p1 && p2 && p1.x !== p2.x ? (Math.log(p2.valor) - Math.log(p1.valor)) / (Math.log(p2.x) - Math.log(p1.x)) : NaN;
    // claude---(calibrar-pontas) passo de no máximo ×/÷ PASSO_MAX: sem isso a 1ª secante (inclinação chutada) pulava até a borda
    // da faixa de x (na 1ª rodada, a lf foi de 0,1 a 0,5 mm, a borda, e parou em 45 s, rente ao piso de 40 s)
    const bruto = (meta - Math.log(valor)) / (k < 0 ? k : inclinacao);
    const passo = Math.max(-Math.log(PASSO_MAX), Math.min(Math.log(PASSO_MAX), bruto));
    let proximo = x * Math.exp(passo);
    if (proximo <= xLo) proximo = avaliado(xLo) ? Math.sqrt(xLo * xHi) : xLo;
    else if (proximo >= xHi) proximo = avaliado(xHi) ? Math.sqrt(xLo * xHi) : xHi;
    if (avaliado(proximo) || xHi / xLo < 1.001) return fim('limite');
    x = proximo;
  }
}
