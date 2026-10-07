// claude---(atributos-v4) passo 3, o T3 (o tombo protegido; spec balanceamento-v4.md §3.3): o ΔL horizontal do choque × g, com
// g = fatorEquilibrio(β_I, |L_i|, |L_j|) · clamp(1 − kD·(D_i − 1), 0,6, 1,4); o recuo (Δv) fica físico (β_r = 0). Só com o v4.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade, comArcade } from '../../src/content/compilar-arcade.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarMateriais } from '../../src/content/compilar-materiais.ts';
import type { AtributosCorpo, RegrasArcade } from '../../src/regras/arcade.ts';
import { fatorDefesa, gPreso, numerosTomboV4, PADRAO_TOMBO_V4 } from '../../src/regras/arcade-v4-tombo.ts';
import { equilibrar } from '../../src/regras/arcade-equilibrio.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { numerosV4 } from '../../src/regras/arcade-v4.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { enfileirar, passo } from '../../src/sim/mundo.ts';
import { criarMundoDeJogo } from '../../src/regras/mundo.ts';

const dados = await carregarDadosNode();
const PESADO = 'blitz-striker-100rsf', LEVE = 'grand-cetus-wd145rs'; // 49,8 g e 37,2 g
const v4 = (inclinacao: number, kD: number) => compilarArcade({
  ...dados,
  tuning: { ...dados.tuning, 'arcade.atributos.modelo': 2, 'arcade.v4.tombo.inclinacao': inclinacao, 'arcade.v4.tombo.kD': kD },
});

/** o choque do pesado (corpo 0, a 1 m/s) no leve parado; devolve v e a fração horizontal do L de cada um ao fim do 1º contato */
function choque(regras: RegrasArcade) {
  const arcade = v4(0, 0), specs = [PESADO, LEVE].map((id, i) => comArcade(compilarBey(id, dados), arcade, i));
  const m = criarMundoDeJogo({ chao: criarChaoPlano(), beys: specs, semente: 1, materiais: compilarMateriais(dados), arcade: regras });
  const base = { z: 0, inclinacao: 0, omega: 500, alturaQueda: 0, fase: 0 };
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...base, x: -0.04, direcao: 0, velocidade: 1 } });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...base, x: 0.025, direcao: 0, velocidade: 0 } });
  let tocou = false;
  for (let t = 0; t < 2000; t++) {
    passo(m);
    if (m.emContato.size > 0) tocou = true;
    if (tocou && m.emContato.size === 0) break;
  }
  return m.corpos.map((c) => ({ v: c.v, tilt: Math.sqrt(c.L.x ** 2 + c.L.z ** 2) / Math.sqrt(c.L.x ** 2 + c.L.y ** 2 + c.L.z ** 2) }));
}
const comDef = (r: RegrasArcade, def: number): RegrasArcade => {
  const corpos: AtributosCorpo[] = [{ atk: 1, def: 1, sta: 1 }, { atk: 1, def, sta: 1 }];
  return { ...r, corpos };
};

describe('T3: o fator da DEF', () => {
  it('kD = 0: exatamente 1 para qualquer DEF', () => {
    for (const d of [0.3, 1, 1.231, 1.5, 3]) expect(fatorDefesa(0, d)).toBe(1);
  });
  it('kD 0,5 com a DEF mediana da defesa (1,231): −11,55% de inclinação (a spec arredonda para −12%)', () => {
    expect(fatorDefesa(0.5, 1.231)).toBeCloseTo(1 - 0.5 * 0.231, 12);
    expect(fatorDefesa(0.5, 1)).toBe(1);
    expect(fatorDefesa(0.5, 0.6)).toBeCloseTo(1.2, 12); // DEF baixa inclina mais
  });
  it('preso em [0,6; 1,4]', () => {
    expect(fatorDefesa(0.5, 2)).toBe(0.6);
    expect(fatorDefesa(0.5, 0)).toBe(1.4);
    expect(fatorDefesa(2, 0.5)).toBe(1.4);
  });
});

describe('T3: a compilação e o hash', () => {
  it('com o v4: o equilíbrio é o do v4, recuo 0 e elástico 0 (o Δv fica físico); o tombo entra no hash com −25', () => {
    const r = v4(2, 0.5).regras;
    expect(r.equilibrio).toEqual({ recuo: 0, inclinacao: 2, elastico: 0, tetoElastico: 0 });
    // claude---(atributos-v4) o gMax (Crivo, 2ª rodada da janela 2) entra no hash junto do tombo
    expect(r.v4?.tombo).toEqual({ inclinacao: 2, kD: 0.5, gMax: 1.5 });
    expect(numerosTomboV4(r.v4!.tombo!)).toEqual([-25, 2, 0.5, 1.5]);
    const n = numerosV4(r.v4), k = n.indexOf(-25); // claude---(atributos-v4) o T5 (−27) vem depois do tombo
    expect(n.slice(k, k + 3)).toEqual([-25, 2, 0.5]);
  });
  it('o padrão do tuning é o do PADRAO_TOMBO_V4 (β_I 1 pela regra do β_I, kD 0,5)', () => { // claude---(atributos-v4)
    expect(dados.tuning['arcade.v4.tombo.inclinacao']).toBe(PADRAO_TOMBO_V4.inclinacao);
    expect(dados.tuning['arcade.v4.tombo.kD']).toBe(PADRAO_TOMBO_V4.kD);
  });
  it('sem o v4 (modelo 1, o padrão), nada do tombo nas regras', () => {
    expect(compilarArcade(dados).regras.v4).toBeUndefined();
  });
});

describe('T3: no choque', () => {
  it('β_I = 0 e kD = 0: v e L bit a bit iguais aos de sem equilíbrio', () => {
    const r = v4(0, 0).regras, sem: RegrasArcade = { ...r, equilibrio: undefined };
    expect(choque(comDef(r, 1.4))).toEqual(choque(comDef(sem, 1.4)));
  });
  it('a DEF alta inclina menos: kD 0,5 com DEF 1,4 tomba o leve menos que kD 0', () => {
    const a = choque(comDef(v4(0, 0.5).regras, 1.4)), b = choque(comDef(v4(0, 0).regras, 1.4));
    expect(a[1]!.tilt).toBeLessThan(b[1]!.tilt);
  });
  it('a DEF baixa inclina mais: kD 0,5 com DEF 0,6 tomba o leve mais que kD 0', () => {
    const a = choque(comDef(v4(0, 0.5).regras, 0.6)), b = choque(comDef(v4(0, 0).regras, 0.6));
    expect(a[1]!.tilt).toBeGreaterThan(b[1]!.tilt);
  });
  it('β_I 2 protege o leve (|L| menor) do tombo', () => {
    const a = choque(comDef(v4(2, 0).regras, 1)), b = choque(comDef(v4(0, 0).regras, 1));
    expect(a[1]!.tilt).toBeLessThan(b[1]!.tilt);
  });
});

// claude---(atributos-v4) o gMax (Crivo, 2ª rodada da janela 2): o ΔL_h que o equilibrar aplica sai com o fator preso
describe('T3: o teto do g (gMax)', () => {
  /** corpo 0 (|L| 3, DEF 0,8) contra o 1 (|L| 1, DEF 1,2); o solver deu ΔL_h = 0,1 em x ao 0. g cru do 0 = 1,6 × 1,1 = 1,76 */
  function aplicado(gMax: number): number {
    const r = { ...v4(2, 0.5).regras, corpos: [{ atk: 1, def: 0.8, sta: 1 }, { atk: 1, def: 1.2, sta: 1 }] };
    const regras: RegrasArcade = { ...r, v4: { ...r.v4!, tombo: { ...r.v4!.tombo!, gMax } } };
    const corpo = (L: { x: number; y: number; z: number }) => ({ ativo: true, v: { x: 0, y: 0, z: 0 }, L, spec: { massa: 0.04 } });
    const cs = [corpo({ x: 0.1, y: 3, z: 0 }), corpo({ x: 0, y: 1, z: 0 })] as unknown as Corpo[];
    const s = { v: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }], L: [{ x: 0, y: 3, z: 0 }, { x: 0, y: 1, z: 0 }] };
    equilibrar(cs, regras, s, [{ i: 0, j: 1, inicio: 0, fim: 1 }], [1]);
    return cs[0]!.L.x;
  }
  it('gMax 1,5 (o padrão): o ΔL_h de 0,1 sai 0,15', () => expect(aplicado(1.5)).toBeCloseTo(0.15, 12));
  it('gMax 2,24 (sem teto): sai 0,176, o g cru', () => expect(aplicado(2.24)).toBeCloseTo(0.176, 12));
  it('sem o v4, o equilibrar não tem teto (o v3 fica bit a bit)', () => expect(gPreso(1.76, undefined)).toBe(1.76));
});
