// claude---(atributos-v4)
// A compilação do Atributos v4 (arcade.atributos.modelo = 2; spec rascunhos/relatorios/balanceamento-v4.md §3.0): monta `v4` e, nos passos
// seguintes, o triângulo, o equilíbrio e o coice INTEIROS a partir das chaves arcade.v4.* (um dono por objeto: as chaves do v3 para eles ficam sem
// efeito). Com o v4, o teto do choque é o do T1: forcaChoque = fRef (o arcade.choque.forca fica sem efeito; a J o marca).
// As chaves são resolvidas sempre (o catálogo marca como morta a chave que a compilação não lê); compilarArcade só usa o resultado com o v4.
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';
// claude---(atributos-v4) T2: PADRAO_COICE_V4, ParamsCoiceV4
import {
  PADRAO_CHOQUE_V4, PADRAO_COICE_V4, PADRAO_TOMBO_V4, type ParamsChoqueV4, type ParamsCoiceV4, type ParamsTomboV4, type RegrasArcade,
} from '../regras/arcade.ts';

/** O que o v4 põe nas regras no lugar do que o v3 põe (o triângulo e o coice base ficam de fora até o v4 ter os seus). claude---(atributos-v4) T3: o
 * equilíbrio é o do v4, sempre presente (o `fotografar` só roda com ele; a foto serve ao T2 e ao T3) */
export type ParteV4 = Pick<RegrasArcade, 'v4'> & {
  readonly forcaChoque: number; readonly equilibrio: NonNullable<RegrasArcade['equilibrio']>;
  readonly triangulo: NonNullable<RegrasArcade['triangulo']>; // claude---(atributos-v4) T4
};

function choqueV4(dados: Dados): ParamsChoqueV4 {
  const c = dados.arcade?.v4?.choque;
  if (!c) return PADRAO_CHOQUE_V4;
  const k = (campo: keyof typeof c): number => resolver(c[campo], `arcade.v4.choque.${campo}`, dados.tuning);
  const vRef = k('vRef'), p = {
    fRef: k('fRef'), muRef: k('muRef'), vRef, vmin: vRef, fMax: k('fMax'), fAbertura: k('fAbertura'), aberturaS: k('aberturaS'),
    piso: k('piso') >= 0.5 ? 1 : 0, fMin: k('fMin'), // claude---(atributos-v4) o piso proporcional (0/1) e o mínimo de segurança
  };
  if (!(p.fRef > 0 && p.fMax >= p.fRef && p.muRef > 0 && p.vRef > 0 && p.fAbertura > 0 && p.aberturaS >= 0 && p.fMin > 0 && p.fMin <= p.fRef)) {
    throw new Error(`arcade.v4.choque: fRef > 0, fMax ≥ fRef, muRef, vRef e fAbertura > 0, aberturaS ≥ 0, 0 < fMin ≤ fRef (${JSON.stringify(p)})`);
  }
  return p;
}

// claude---(atributos-v4) T3: β_I em [0, 4] (a faixa do equilíbrio do v3), kD ≥ 0; gMax em [1, 2,24] (sem a chave, o padrão 1,5)
function tomboV4(dados: Dados): ParamsTomboV4 {
  const t = dados.arcade?.v4?.tombo;
  if (!t) return PADRAO_TOMBO_V4;
  const p = {
    inclinacao: resolver(t.inclinacao, 'arcade.v4.tombo.inclinacao', dados.tuning), kD: resolver(t.kD, 'arcade.v4.tombo.kD', dados.tuning),
    gMax: t.gMax ? resolver(t.gMax, 'arcade.v4.tombo.gMax', dados.tuning) : PADRAO_TOMBO_V4.gMax!,
  };
  if (!(p.inclinacao >= 0 && p.inclinacao <= 4 && p.kD >= 0 && p.gMax >= 1 && p.gMax <= 2.24)) {
    throw new Error(`arcade.v4.tombo: inclinacao em [0, 4], kD ≥ 0, gMax em [1, 2,24] (${JSON.stringify(p)})`);
  }
  return p;
}

// claude---(atributos-v4) T4: o triângulo v4 inteiro (arcade-triangulo.ts e arcade-pressao.ts não mudam); o ganho conta a velocidade uma vez só
// (o jn já cresce com ela pelo T1). Sem o grupo, os valores da spec §3.4
function trianguloV4(dados: Dados): NonNullable<RegrasArcade['triangulo']> {
  const t = dados.arcade?.v4?.triangulo;
  if (!t) return { ganho: 0, vRef: 0.5, pressao: 0.4, janela: 1.5, desgaste: 0.5 };
  const k = (c: keyof typeof t): number => resolver(t[c], `arcade.v4.triangulo.${c}`, dados.tuning);
  return { ganho: k('ganho'), vRef: k('vRef'), pressao: k('pressao'), janela: k('janela'), desgaste: k('desgaste') };
}

// claude---(atributos-v4) T2: kE em [0, 2] e kR em [0, 1] (o preso de f e r na regra segura os extremos)
function coiceV4(dados: Dados): ParamsCoiceV4 {
  const c = dados.arcade?.v4?.coice;
  if (!c) return PADRAO_COICE_V4;
  const p = { kE: resolver(c.kE, 'arcade.v4.coice.kE', dados.tuning), kR: resolver(c.kR, 'arcade.v4.coice.kR', dados.tuning) };
  if (!(p.kE >= 0 && p.kR >= 0)) throw new Error(`arcade.v4.coice: kE e kR ≥ 0 (${JSON.stringify(p)})`);
  return p;
}

export function compilarV4(dados: Dados): ParteV4 {
  const choque = choqueV4(dados), tombo = tomboV4(dados); // claude---(atributos-v4) T3
  // claude---(atributos-v4) T3: o recuo (Δv) fica físico (β_r = 0) e o elástico fica de fora (o dono não aprovou "achatar quem joga melhor")
  const equilibrio = { recuo: 0, inclinacao: tombo.inclinacao, elastico: 0, tetoElastico: 0 };
  // claude---(atributos-v4) T5: o k da STA (sem a chave, o de hoje: 0,1)
  const sta = dados.arcade?.v4?.notaKSta, notaKSta = sta ? resolver(sta, 'arcade.v4.notaKSta', dados.tuning) : 0.1;
  return {
    v4: { versao: 4, choque, tombo, notaKSta, coice: coiceV4(dados) }, // claude---(atributos-v4) T2
    forcaChoque: choque.fRef, equilibrio, triangulo: trianguloV4(dados) };
}
