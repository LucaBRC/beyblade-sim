// claude---(ponta-cs)
// Os critérios 0–3 do plano (rascunhos/relatorios/ponta-cs-plano.md, §3) aplicados às medianas de um cenário, no mesmo corpo (Ray).
// Os limiares são os do plano (proposta aprovada): 50% e 80% da vh da variante D (a ponta da S no Ray), 15% do tempo acima de 8°.
// "Difere" = a mediana de um fica fora do mín–máx do outro.
import type { Medida } from './rodar.ts';
import { resumo } from './tabela.ts';
import type { Resumo } from './tabela.ts';

export type Medidas = Readonly<Record<'A' | 'B' | 'C' | 'D' | 'RF', readonly Medida[]>>;

const col = (m: readonly Medida[], f: (x: Medida) => number): Resumo => resumo(m.map(f));
const difere = (x: Resumo, y: Resumo): boolean => x.med < y.min || x.med > y.max;
const razao = (x: number, d: number): string => (d > 0 ? `${(100 * x / d).toFixed(0)}%` : '-');

/** Linhas de texto: as razões vh/vh(D) e o veredito dos critérios 0, 1, 2 e (se o limiar de 8° foi medido) 3. */
export function criterios(med: Medidas, limiares: readonly number[]): string[] {
  const vh = (id: keyof Medidas): Resumo => col(med[id], (x) => x.vh);
  const pa = (id: keyof Medidas): Resumo => col(med[id], (x) => x.parado);
  const d = vh('D').med;
  const [a, b, c, rf] = [vh('A').med, vh('B').med, vh('C').med, vh('RF').med];
  const razoes = `vh / vh(D): A ${razao(a, d)} · B ${razao(b, d)} · C ${razao(c, d)} · RF ${razao(rf, d)}; parado: A ${
    (100 * pa('A').med).toFixed(0)}% · D ${(100 * pa('D').med).toFixed(0)}%`;
  const queixa = a <= 0.5 * d || (pa('A').med >= 2 * pa('D').med && pa('A').med >= 0.05); // critério 0
  const linhas = [razoes, `critério 0 (a queixa se reproduz: vh(A) ≤ 50% de vh(D) ou parado ≥ 2×): ${queixa ? 'SIM' : 'NÃO'}`];
  if (!(d > 0)) return [...linhas, 'vh(D) é zero ou NaN: sem base para os critérios 1 e 2'];
  const confirma = queixa && b >= 0.8 * d && c < 0.5 * d && difere(vh('A'), vh('B'));
  let veredito = 'INCONCLUSIVO (nenhuma regra do plano se aplica; ver as razões)';
  if (confirma) veredito = 'CONFIRMA: o μ de borracha no ápice é a causa (B recupera, C não, A difere de B)';
  else if (a >= 0.8 * d) veredito = 'DERRUBA: a CS não trava na física pura (vh(A) ≥ 80% de vh(D)); olhar o arcade (tração, firmeza) e o estádio';
  else if (c >= 0.8 * d && b < 0.5 * d) veredito = 'DERRUBA o μ: a causa é o raioGiro (C recupera, B não)';
  else if (b < 0.5 * d && c < 0.5 * d) veredito = 'DERRUBA a causa única: μ e raioGiro juntos (B e C < 50% de vh(D)); a composta tem de tratar os dois';
  linhas.push(`critérios 1 e 2: ${veredito}`);
  const k = limiares.indexOf(8);
  if (k >= 0) {
    const f8 = col(med.A, (x) => x.acima[k] as number).med;
    linhas.push(`critério 3 (o anel tocaria: fração de A acima de 8° ≥ 15%): ${(100 * f8).toFixed(0)}% → ${f8 >= 0.15 ? 'SIM' : 'NÃO (a composta ≈ B)'}`);
  }
  return linhas;
}
