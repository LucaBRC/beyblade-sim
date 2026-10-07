// claude---(atributos-v4) passo 3, o resto: T4 (o triângulo v4, compilado inteiro das chaves arcade.v4.triangulo.*) e T5 (a STA com o notaKSta próprio)
// (spec balanceamento-v4.md §3.4 e §3.5). Só com o modelo 2; um dono por objeto: as chaves do triângulo do v3 ficam sem efeito.
import { describe, expect, it } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../src/content/atributos-rodada.ts';
import { multiplicadoresV3 } from '../../src/content/atributos-v3.ts';
import { numerosV4 } from '../../src/regras/arcade-v4.ts';

const padrao = await carregarDadosNode();
const com = (t: Record<string, number>) => ({ ...padrao, tuning: { ...padrao.tuning, ...t } });
const v4 = (t: Record<string, number> = {}) => com({ 'arcade.atributos.modelo': 2, ...t });
const BEYS = ['storm-pegasus-105rf', 'rock-leone-145wb'];
const corpos = (d: ReturnType<typeof com>) => arcadeDaRodada(d, compilarArcade(d), BEYS).regras.corpos!;

describe('T4: o triângulo v4', () => {
  it('com o v4, o triângulo vem das chaves do v4 (o 1º de cada varredura: ganho 0, desgaste 0,5; vRef, pressão e janela medidos)', () => {
    expect(compilarArcade(v4()).regras.triangulo).toEqual({ ganho: 0, vRef: 0.5, pressao: 0.4, janela: 1.5, desgaste: 0.5 });
  });
  it('um dono por objeto: o triângulo do v3 ligado não passa; o ganho do v4 vale', () => {
    const v3Ligado = { 'arcade.triangulo.ligado': 1, 'arcade.triangulo.ganho': 3, 'arcade.triangulo.desgaste': 0.3 };
    expect(compilarArcade(v4(v3Ligado)).regras.triangulo).toEqual(compilarArcade(v4()).regras.triangulo);
    expect(compilarArcade(v4({ 'arcade.v4.triangulo.ganho': 1.5 })).regras.triangulo?.ganho).toBe(1.5);
  });
  it('sem o v4 (modelo 1, o padrão), o triângulo é o do v3 (desligado: nada)', () => {
    expect(compilarArcade(padrao).regras.triangulo).toEqual(compilarArcade(com({ 'arcade.atributos.modelo': 1 })).regras.triangulo);
  });
});

describe('T5: a STA dura mais (notaKSta)', () => {
  it('multiplicadoresV3: sem kSta, o de hoje; com kSta, só a STA muda', () => {
    const n = { atk: 2, def: 7, sta: 9 };
    expect(multiplicadoresV3(n, 0.1, undefined)).toEqual(multiplicadoresV3(n, 0.1));
    const m = multiplicadoresV3(n, 0.1, 0.14);
    expect(m.atk).toBe(multiplicadoresV3(n, 0.1).atk);
    expect(m.def).toBe(multiplicadoresV3(n, 0.1).def);
    expect(m.sta).toBeCloseTo(1 + 4 * 0.14, 12);
  });
  it('na rodada: o v4 com notaKSta 0,1 (o padrão = o notaK) dá os mesmos corpos do v3; com 0,14, só a STA (e o pas, que é vida/STA) muda', () => {
    const c3 = corpos(com({ 'arcade.atributos.modelo': 1 })), c4 = corpos(v4()), c4b = corpos(v4({ 'arcade.v4.notaKSta': 0.14 }));
    expect(c4).toEqual(c3);
    c4b.forEach((c, i) => {
      expect(c.atk).toBe(c3[i]!.atk);
      expect(c.def).toBe(c3[i]!.def);
      expect((c.pas ?? 1) * c.sta).toBeCloseTo((c3[i]!.pas ?? 1) * c3[i]!.sta, 12); // a vida fica STA × a referência
    });
    expect(c4b.some((c, i) => c.sta !== c3[i]!.sta)).toBe(true);
  });
  it('o notaKSta entra no hash do v4 com −27, antes do piso', () => {
    const r = compilarArcade(v4({ 'arcade.v4.notaKSta': 0.14 })).regras;
    expect(r.v4?.notaKSta).toBe(0.14);
    expect(numerosV4(r.v4).slice(-2)).toEqual([-27, 0.14]);
    const comPiso = compilarArcade(v4({ 'arcade.v4.notaKSta': 0.14, 'arcade.v4.choque.piso': 1 })).regras;
    expect(numerosV4(comPiso.v4).slice(-4)).toEqual([-27, 0.14, -26, 30]);
  });
});
