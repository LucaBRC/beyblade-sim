// claude---(atributos-v4)
// O contrato do Atributos v4 (arcade.atributos.modelo = 2; spec rascunhos/relatorios/balanceamento-v4.md §3.0). O v4 é o v3 (as notas e a aplicação)
// mais as regras próprias, cada uma com as subconfigurações em arcade.v4.*. Um dono por objeto: com o v4, o triângulo, o equilíbrio e o coice base
// vêm só do v4 (compilar-v4.ts); as chaves do v3 para eles ficam sem efeito (a J as marca). Ausente nas regras = o jogo de antes, o mesmo hash.
// As regras entram uma a uma, nos passos da spec (§6); o passo 0b só abre o objeto.

/** As regras do v4 (as do v3 seguem em RegrasArcade, com atributosV3). */
export interface RegrasV4 {
  /** a versão do contrato; entra no hash depois do −23 */
  readonly versao: 4;
}

/** Os números do v4 no hash, marcados com −23 (−24 é o estado do T1, em numerosEstadoArcade); sem v4, nada. */
export const numerosV4 = (v4: RegrasV4 | undefined): number[] => (v4 ? [-23, v4.versao] : []);
