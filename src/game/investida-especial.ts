// claude---(batalha-ativa)
// Proposta D, o Especial (arcade-ativo-resultado.md §2D), com `especial.ligado`: uma Investida COMPLETA que gasta giro, não barra. O mesmo
// ciclo do investida.ts (preparação, estocada, recuperação), com os números do Especial: preparação mais longa (`preparacaoS` 0,45 s), ataque
// `ataque` 1,6 e teto do choque ×`tetoChoque` 5 na estocada, e `custoGiro` (8%) do giro tirado no impulso: errar deixa o bey mais fraco, e a
// recuperação de quem erra é a da Investida (1,1 s exposto). Só sai com a barra cheia (a barra NÃO é gasta: o custo é o giro) e com giro ≥
// `giroMin` (60%) do de lançamento. Não há comando novo no sim: é o `ComandoImpulso` (custoGiro) e o `ComandoGolpe` da Investida com outros números.
import type { CorpoFoto, ParamsControles } from './controles-tipos.ts';

/** Os params com a Investida trocada pelos números do Especial (a recuperação e o resto ficam os da Investida). */
export function paramsDoEspecial(p: ParamsControles): ParamsControles {
  const e = p.especial;
  return { ...p, investida: { ...p.investida, preparacaoS: e.preparacaoS, ataque: e.ataque, tetoChoque: e.tetoChoque, custoGiro: e.custoGiro } };
}

/** O motivo de o Especial não sair agora, ou null (pode). */
export function motivoSemEspecial(me: CorpoFoto, barra: number, p: ParamsControles): string | null {
  if (p.especial.ligado < 0.5 || p.investida.ligado < 0.5) return 'Especial desligado';
  if (barra < 1 - 1e-9) return 'barra não está cheia';
  if (me.giroInicial !== undefined && me.giro < p.especial.giroMin * me.giroInicial) return 'giro abaixo do mínimo';
  return null;
}
