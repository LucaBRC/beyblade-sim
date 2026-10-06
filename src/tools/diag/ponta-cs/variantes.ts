// claude---(ponta-cs)
// Variantes da ponta do Ray Unicorno D125CS só em memória (o dado não muda), todas no MESMO corpo (massa, I e l do Ray):
// a CS e a S diferem em dois números, o μ e o raioGiro (que vira o raio de contato a de Contensou), e os dois mexem na translação
// em sentidos opostos. O 2×2 abaixo os separa. O μ e o raioGiro da S vêm da PontaSpec compilada da S, não de número solto aqui.
import type { BeySpec, PontaSpec } from '../../../sim/bey-spec.ts';

export interface Variante {
  readonly id: 'A' | 'B' | 'C' | 'D' | 'RF';
  readonly nome: string;
  readonly spec: BeySpec;
}

export interface Pontas {
  /** a PontaSpec da Storm Pegasus 105RF (disco de borracha) */
  readonly rf: PontaSpec;
  /** a PontaSpec do Flame Sagittario C145S (afiada de plástico) */
  readonly s: PontaSpec;
}

const comPonta = (corpo: BeySpec, ponta: PontaSpec): BeySpec => ({ ...corpo, ponta });
const f = (x: number): string => x.toFixed(2).replace('.', ',');

export function variantes(ray: BeySpec, { rf, s }: Pontas): Variante[] {
  const cs = ray.ponta;
  return [
    { id: 'A', nome: `A. CS atual (μ ${f(cs.atrito)}, raioGiro ${f(cs.raioGiro * 1000)} mm)`, spec: ray },
    { id: 'B', nome: `B. μ da S (${f(s.atrito)}), raioGiro da CS`, spec: comPonta(ray, { ...cs, atrito: s.atrito }) },
    { id: 'C', nome: `C. μ da CS, raioGiro da S (${f(s.raioGiro * 1000)} mm)`, spec: comPonta(ray, { ...cs, raioGiro: s.raioGiro }) },
    { id: 'D', nome: 'D. a ponta inteira da S no Ray (controle)', spec: comPonta(ray, s) },
    { id: 'RF', nome: 'RF. a ponta inteira da RF no Ray (controle borracha)', spec: comPonta(ray, rf) },
  ];
}
