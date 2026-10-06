// claude---(calibrar-pontas)
// Busca de um x (o raioGiro de uma ponta) que ponha uma medida (o tempo solo, mediana das sementes) dentro de uma faixa,
// sabendo que a medida CAI quando x sobe (a sonda de raioGiro mín/máx confirmou nas 9 pontas medidas). Secante no log
// (tempo ~ raioGiro^k), presa num intervalo que sempre contém a resposta; mira a média geométrica da faixa.
// Os pontos avaliados são exatos (o início e as bordas da faixa entram como estão: o sim é caótico na última casa).
// claude---(calibrador-centro) Para no TERÇO CENTRAL da faixa (em log), não no 1º valor dentro: colado na borda a mediana
// de 10 sementes (±15%) sai da faixa na amostra seguinte (revisão total, M4). O candidato só vale se a mediana de uma 2ª
// amostra de sementes (outras, mesmo tamanho) também cair na faixa; senão o ponto é rejeitado e a busca continua.
// O resultado traz o IC95 da mediana (bootstrap com PRNG semeado) das sementes do ponto escolhido.

import { icMediana, mediana } from './estatistica.ts';
import type { IntervaloMediana } from './estatistica.ts';

/** medida de um x: só a mediana, ou a mediana com os valores por semente (dá o IC e a 2ª amostra) */
export interface Amostra { readonly mediana: number; readonly valores: readonly number[] }
export interface Ponto {
  readonly x: number;
  /** mediana da amostra; num ponto rejeitado, a mediana das duas amostras juntas (guia melhor a busca) */
  readonly valor: number;
  /** claude---(calibrador-centro) mediana da 2ª amostra de sementes, quando o ponto foi candidato */
  readonly confirmacao?: number;
  /** claude---(calibrador-centro) a 1ª amostra caiu no centro, mas a 2ª saiu da faixa: ruído, não resposta */
  readonly rejeitado?: boolean;
}
export type Motivo = 'dentro' | 'piso' | 'teto' | 'limite' | 'instavel';
export interface ResultadoFaixa {
  readonly x: number;
  readonly valor: number;
  /** dentro: achou (no centro, ou o mais central dentro da faixa se os passos acabaram) e a 2ª amostra confirmou;
   *  piso/teto: nem a borda da faixa de x alcança (piso = curto demais mesmo no x mínimo); limite: acabaram as avaliações;
   *  instavel: todo candidato dentro da faixa foi rejeitado pela 2ª amostra */
  readonly motivo: Motivo;
  readonly pontos: readonly Ponto[];
  /** claude---(calibrador-centro) mediana da 2ª amostra do ponto escolhido (null: não houve) */
  readonly confirmacao: number | null;
  /** claude---(calibrador-centro) IC95 da mediana das sementes do ponto escolhido (as duas amostras juntas, se houve 2ª); null: 1 valor só */
  readonly ic: IntervaloMediana | null;
}

/** maior fator de mudança de x numa avaliação */
export const PASSO_MAX = 3;
/** claude---(calibrador-centro) o centro é o terço do meio da faixa em log: |ln(v/centro)| ≤ ln(max/min) × FRACAO_CENTRAL / 2 */
export const FRACAO_CENTRAL = 1 / 3;

const normal = (m: number | Amostra): Amostra => (typeof m === 'number' ? { mediana: m, valores: [m] } : m);

export async function buscarNaFaixa(
  medir: (x: number) => Promise<number | Amostra>,
  faixaX: { readonly min: number; readonly max: number },
  alvo: { readonly min: number; readonly max: number },
  inicio: number,
  maxAvaliacoes = 6,
  inclinacao = -0.3,
  confirmar?: (x: number) => Promise<number | Amostra>, // claude---(calibrador-centro) 2ª amostra de sementes; sem ela, todo candidato vale
): Promise<ResultadoFaixa> {
  const meta = Math.log(Math.sqrt(alvo.min * alvo.max));
  const meia = Math.log(alvo.max / alvo.min) * FRACAO_CENTRAL / 2; // claude---(calibrador-centro)
  const dentro = (v: number) => v >= alvo.min && v <= alvo.max;
  const central = (v: number) => Math.abs(Math.log(v) - meta) <= meia;
  const pontos: Ponto[] = [];
  const valores = new Map<number, readonly number[]>(); // por x: as sementes que entram no IC
  // o x da resposta fica entre xLo e xHi; as bordas da faixa de x ainda não avaliadas valem como candidatas
  let xLo = faixaX.min, xHi = faixaX.max;
  const dist = (p: Ponto) => Math.abs(Math.log(p.valor) - meta);
  const maisCentral = (ps: readonly Ponto[]) => ps.reduce((a, p) => (dist(p) < dist(a) ? p : a));
  const melhor = () => { const ok = pontos.filter((p) => !p.rejeitado); return maisCentral(ok.length ? ok : pontos); };
  const fim = (motivo: Motivo, p: Ponto = melhor()): ResultadoFaixa =>
    ({ x: p.x, valor: p.valor, motivo, pontos, confirmacao: p.confirmacao ?? null, ic: icMediana(valores.get(p.x) ?? [p.valor]) });
  const avaliado = (x: number) => pontos.some((p) => p.x === x);
  const trocar = (p: Ponto, novo: Ponto) => { pontos[pontos.indexOf(p)] = novo; return novo; };

  /** a 2ª amostra confirma? Devolve o ponto com a confirmação, ou null (rejeitado: valor = mediana das duas amostras) */
  async function aceitar(p: Ponto): Promise<Ponto | null> {
    if (!confirmar) return p;
    const c = normal(await confirmar(p.x));
    const juntas = [...(valores.get(p.x) ?? [p.valor]), ...c.valores];
    valores.set(p.x, juntas);
    if (dentro(c.mediana)) return trocar(p, { ...p, confirmacao: c.mediana });
    trocar(p, { ...p, confirmacao: c.mediana, rejeitado: true, valor: mediana(juntas) });
    return null;
  }

  /** acabaram as avaliações: o ponto mais central dentro da faixa e confirmado ainda serve */
  async function esgotado(): Promise<ResultadoFaixa> {
    const candidatos = pontos.filter((p) => !p.rejeitado && p.confirmacao === undefined && dentro(p.valor)).sort((a, b) => dist(a) - dist(b));
    for (const c of candidatos) { const ok = await aceitar(c); if (ok) return fim('dentro', ok); }
    const jaOk = pontos.filter((p) => !p.rejeitado && p.confirmacao !== undefined && dentro(p.valor));
    if (jaOk.length) return fim('dentro', maisCentral(jaOk));
    const rejeitados = pontos.filter((p) => p.rejeitado);
    // instável: o melhor palpite são as duas amostras juntas do rejeitado mais central, não um ponto que nenhuma 2ª amostra viu
    return rejeitados.length ? fim('instavel', maisCentral(rejeitados)) : fim('limite');
  }

  let x = inicio;
  for (;;) {
    const a = normal(await medir(x));
    pontos.push({ x, valor: a.mediana });
    valores.set(x, a.valores);
    if (dentro(a.mediana) && central(a.mediana)) {
      const ok = await aceitar(pontos[pontos.length - 1]!);
      if (ok) return fim('dentro', ok);
    }
    const valor = pontos[pontos.length - 1]!.valor; // rejeitado: a mediana das duas amostras
    // longo demais: a resposta está acima de x; curto demais: abaixo
    if (valor > alvo.max) xLo = Math.max(xLo, x); else if (valor < alvo.min) xHi = Math.min(xHi, x);
    if (valor > alvo.max && x >= faixaX.max) return fim('teto');
    if (valor < alvo.min && x <= faixaX.min) return fim('piso');
    if (pontos.length >= maxAvaliacoes) return esgotado();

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
    if (avaliado(proximo) || xHi / xLo < 1.001) return esgotado();
    x = proximo;
  }
}
