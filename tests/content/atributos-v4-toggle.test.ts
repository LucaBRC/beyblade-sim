// claude---(atributos-v4) passo 0b: o toggle 0/1/2 (arcade.atributos.modelo = 2 é o v4), o objeto v4 e o que ele anula
import { describe, expect, it } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { atributosEfetivos } from '../../src/content/atributos-rodada.ts';
import { numerosArcade } from '../../src/regras/arcade-numeros.ts';
import { anuladaPor, avisoAnulada } from '../../src/tools/painel-arcade/em-teste-atributos.ts';

const padrao = await carregarDadosNode();
const com = (t: Record<string, number>) => ({ ...padrao, tuning: { ...padrao.tuning, ...t } });
const v3 = com({ 'arcade.atributos.modelo': 1 }), v4 = com({ 'arcade.atributos.modelo': 2 });

describe('passo 0b: o toggle do v4', () => {
  it('(a) com modelo = 1 (o padrão), nada de v4: as regras e o hash não têm o −23', () => {
    expect(padrao.tuning['arcade.atributos.modelo']).toBe(1);
    const r = compilarArcade(v3).regras;
    expect('v4' in r).toBe(false);
    expect(compilarArcade(v3)).toEqual(compilarArcade(padrao));
    expect(numerosArcade(r)).not.toContain(-23);
  });
  it('(b) com modelo = 2: o v3 ligado, o v4 presente e o hash = o do v3 + [−23, 4, os números do T1]', () => {
    const r = compilarArcade(v4).regras;
    expect(r.atributosV3).toBe(true);
    expect(r.v4?.versao).toBe(4);
    expect(r.forcaChoque).toBe(compilarArcade(v3).regras.forcaChoque); // fRef = 45 = o arcade.choque.forca de hoje
    const c = r.v4!.choque;
    // claude---(atributos-v4) o soPrimeiroTick saiu do hash
    // claude---(atributos-v4) T3 (−25), T2 (−28) e T5 (−27)
    // claude---(atributos-v4) o gMax 1,5 entra depois do kD
    const doV4 = [-23, 4, c.fRef, c.muRef, c.vRef, c.vmin, c.fMax, c.fAbertura, c.aberturaS, -25, 1, 0.5, 1.5, -28, 1, 0.5, -27, 0.1];
    // claude---(atributos-v4) T3: o equilíbrio do v4 (recuo 0, β_I 1 pela regra do β_I, elástico 0) entra com o −13 de sempre, antes do −23
    // claude---(atributos-v4) T4: o triângulo do v4 (ganho 0) entra com o −15 de sempre (pressão e desgaste), depois do −13
    expect(numerosArcade(r)).toEqual([...numerosArcade(compilarArcade(v3).regras), -13, 0, 1, 0, 0, -15, 0.5, 0.4, 1.5, 0.5, ...doV4]);
  });
  it('(c) as notas dos beys iguais no v3 e no v4', () => {
    for (const id of padrao.beys.keys()) expect(atributosEfetivos(v4, id), id).toEqual(atributosEfetivos(v3, id));
  });
  it('(d) um dono por objeto: com o v4, o triângulo, o equilíbrio e o coice base do v3 ficam de fora mesmo ligados', () => {
    const ligados = { 'arcade.triangulo.ligado': 1, 'arcade.equilibrio.elastico': 20, 'arcade.atributos.coiceBase': 2 };
    const r3 = compilarArcade(com({ ...ligados, 'arcade.atributos.modelo': 1 })).regras;
    expect(r3.triangulo).toBeDefined(); expect(r3.equilibrio).toBeDefined(); expect(r3.coiceBase).toBe(2);
    const r4 = compilarArcade(com({ ...ligados, 'arcade.atributos.modelo': 2 })).regras;
    // claude---(atributos-v4) T3: o equilíbrio agora é o do v4 (o elástico 20 do v3 não passa)
    // claude---(atributos-v4) T4: o triângulo agora é o do v4 (o ganho 3 do v3 ligado não passa)
    expect(r4.triangulo).toEqual({ ganho: 0, vRef: 0.5, pressao: 0.4, janela: 1.5, desgaste: 0.5 }); expect(r4.coiceBase).toBeUndefined();
    expect(r4.equilibrio).toEqual({ recuo: 0, inclinacao: 1, elastico: 0, tetoElastico: 0 }); // claude---(atributos-v4) β_I 1 (REGRA-BETA.md)
    expect(r4.v4).toBeDefined();
  });
  it('(e) a J marca o que o v4 anula, e o v3 segue como antes', () => {
    const m = (x: number) => ({ 'arcade.atributos.modelo': x });
    for (const k of ['arcade.triangulo.ligado', 'arcade.triangulo.ganho', 'arcade.equilibrio.elastico', 'arcade.atributos.coiceBase',
      'arcade.atributos.coiceVmin', 'arcade.atributos.pisoAtributo', 'arcade.choque.forca']) {
      expect(anuladaPor(k, m(2)), k).toBe('v4');
      expect(avisoAnulada(k, m(2))).toMatch(/v4/);
    }
    expect(anuladaPor('arcade.triangulo.ligado', m(1))).toBeNull();
    expect(anuladaPor('arcade.atributos.pisoAtributo', m(1))).toBe('v3');
    expect(anuladaPor('arcade.atributos.notaK', m(2))).toBeNull();
    expect(anuladaPor('arcade.atributos.pisoAtributo', m(0))).toBeNull();
  });
});
