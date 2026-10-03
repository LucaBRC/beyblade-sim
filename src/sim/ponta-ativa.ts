// claude---(sistema-4d)
// A ponta que toca o chão agora. A F:D (e o X:D no Ultimate Balance) troca de ponta pela força centrífuga: um
// mecanismo reversível, então a ponta ativa depende só do |giro| atual (nada novo no Corpo nem no hash). Sem
// `troca`, devolve c.spec.ponta antes de qualquer conta: os beys de hoje andam bit a bit iguais.
import type { PontaSpec } from './bey-spec.ts';
import { giro } from './corpo.ts';
import type { Corpo } from './corpo.ts';

/** Desce a cadeia de trocas enquanto |giro| < abaixoDe (no limiar exato, fica a de cima). */
export function pontaAtiva(c: Corpo): PontaSpec {
  let p = c.spec.ponta;
  if (p.troca === undefined) return p;
  const w = Math.abs(giro(c));
  while (p.troca !== undefined && w < p.troca.abaixoDe) p = p.troca.ponta;
  return p;
}
