// claude---(atributos-v4)
// A compilação do Atributos v4 (arcade.atributos.modelo = 2; spec rascunhos/relatorios/balanceamento-v4.md §3.0): monta `v4` e, nos passos
// seguintes, o triângulo, o equilíbrio e o coice INTEIROS a partir das chaves arcade.v4.* (um dono por objeto: as chaves do v3 para eles ficam sem
// efeito). Com o v4, o teto do choque é o do T1: forcaChoque = fRef (o arcade.choque.forca fica sem efeito; a J o marca).
// As chaves são resolvidas sempre (o catálogo marca como morta a chave que a compilação não lê); compilarArcade só usa o resultado com o v4.
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';
import { PADRAO_CHOQUE_V4, type ParamsChoqueV4, type RegrasArcade } from '../regras/arcade.ts';

/** O que o v4 põe nas regras no lugar do que o v3 põe (triângulo, equilíbrio e coice base ficam de fora até o v4 ter os seus). */
export type ParteV4 = Pick<RegrasArcade, 'v4'> & { readonly forcaChoque: number };

function choqueV4(dados: Dados): ParamsChoqueV4 {
  const c = dados.arcade?.v4?.choque;
  if (!c) return PADRAO_CHOQUE_V4;
  const k = (campo: keyof typeof c): number => resolver(c[campo], `arcade.v4.choque.${campo}`, dados.tuning);
  const vRef = k('vRef'), p = {
    fRef: k('fRef'), muRef: k('muRef'), vRef, vmin: vRef, fMax: k('fMax'), fAbertura: k('fAbertura'), aberturaS: k('aberturaS'),
    soPrimeiroTick: k('soPrimeiroTick') >= 0.5 ? 1 : 0, // claude---(atributos-v4) 0/1
  };
  if (!(p.fRef > 0 && p.fMax >= p.fRef && p.muRef > 0 && p.vRef > 0 && p.fAbertura > 0 && p.aberturaS >= 0)) {
    throw new Error(`arcade.v4.choque: fRef > 0, fMax ≥ fRef, muRef, vRef e fAbertura > 0, aberturaS ≥ 0 (${JSON.stringify(p)})`);
  }
  return p;
}

export function compilarV4(dados: Dados): ParteV4 {
  const choque = choqueV4(dados);
  return { v4: { versao: 4, choque }, forcaChoque: choque.fRef };
}
