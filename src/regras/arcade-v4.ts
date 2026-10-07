// claude---(atributos-v4)
// O contrato do Atributos v4 (arcade.atributos.modelo = 2; spec rascunhos/relatorios/balanceamento-v4.md §3.0). O v4 é o v3 (as notas e a aplicação)
// mais as regras próprias, cada uma com as subconfigurações em arcade.v4.*. Um dono por objeto: com o v4, o triângulo, o equilíbrio e o coice base
// vêm só do v4 (compilar-v4.ts); as chaves do v3 para eles ficam sem efeito (a J as marca). Ausente nas regras = o jogo de antes, o mesmo hash.
// As regras entram uma a uma, nos passos da spec (§6): o 0b abriu o objeto; o 1b põe o T1 (choque).
import type { ParamsChoqueV4 } from './arcade-v4-choque.ts';
import { numerosTomboV4, type ParamsTomboV4 } from './arcade-v4-tombo.ts'; // claude---(atributos-v4) T3

/** As regras do v4 (as do v3 seguem em RegrasArcade, com atributosV3). */
export interface RegrasV4 {
  /** a versão do contrato; entra no hash depois do −23 */
  readonly versao: 4;
  /** claude---(atributos-v4) T1, o choque dinâmico (arcade-v4-choque.ts) */
  readonly choque: ParamsChoqueV4;
  /** claude---(atributos-v4) T3, o tombo protegido (arcade-v4-tombo.ts; age no equilibrar). Ausente = sem o termo da DEF */
  readonly tombo?: ParamsTomboV4;
}

/** Os números do v4 no hash, marcados com −23 (−24 é o estado do T1, em numerosEstadoArcade); sem v4, nada. */
export const numerosV4 = (v4: RegrasV4 | undefined): number[] => {
  if (!v4) return [];
  const c = v4.choque;
  const doT1 = [-23, v4.versao, c.fRef, c.muRef, c.vRef, c.vmin, c.fMax, c.fAbertura, c.aberturaS, c.soPrimeiroTick]; // claude---(atributos-v4) soPrimeiroTick
  const comTombo = v4.tombo ? [...doT1, ...numerosTomboV4(v4.tombo)] : doT1; // claude---(atributos-v4) T3, marcado com −25
  return c.piso >= 0.5 ? [...comTombo, -26, c.fMin] : comTombo; // claude---(atributos-v4) o piso, marcado com −26; com a chave em 0, o hash de hoje
};
