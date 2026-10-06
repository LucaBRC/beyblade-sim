// claude---(triangulo-tipos-2) pressão e desgaste do triângulo dos tipos: desligadas, o jogo e o hash são os de hoje; ligadas, mudam só o que dizem
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../src/content/atributos-rodada.ts';
import { numerosArcade, regrasArcade } from '../../src/regras/arcade.ts';
import { fatorPressao, novoEstadoPressao, registrarChoque, esfriar } from '../../src/regras/arcade-pressao.ts';
import { choqueControlado } from './arcade-dano-cena.ts';

const dados = await carregarDadosNode();
const A = 'blitz-striker-100rsf', B = 'grand-cetus-wd145rs';
const com = (t: Record<string, number>) => compilarArcade({ ...dados, tuning: { ...dados.tuning, ...t } });

describe('pressão e desgaste: desligados são o jogo de hoje', () => {
  it('os padrões são 0 e não entram no objeto das regras nem no hash', () => {
    expect(dados.tuning['arcade.triangulo.pressao']).toBe(0);
    expect(dados.tuning['arcade.triangulo.desgaste']).toBe(0);
    expect(compilarArcade(dados).regras.triangulo).toBeUndefined();
    const base = com({ 'arcade.triangulo.ligado': 1 }).regras;
    expect(base.triangulo).toEqual({ ganho: dados.tuning['arcade.triangulo.ganho'], vRef: dados.tuning['arcade.triangulo.vReferencia'] });
    expect(numerosArcade(regrasArcade({ triangulo: { ganho: 2, vRef: 0.5 } }))).toEqual(
      numerosArcade(regrasArcade({ triangulo: { ganho: 2, vRef: 0.5, pressao: 0, desgaste: 0 } }))
    );
  });
  it('ligadas, entram no objeto e no hash com o marcador −15; sozinhas valem sem o ganho', () => {
    const r = com({ 'arcade.triangulo.pressao': 1, 'arcade.triangulo.desgaste': 0.3 }).regras.triangulo!;
    expect(r).toMatchObject({ ganho: 0, pressao: 1, janela: 1.5, desgaste: 0.3 });
    const n = numerosArcade(regrasArcade({ triangulo: r }));
    expect(n.slice(n.indexOf(-15))).toEqual([-15, 0.5, 1, 1.5, 0.3]);
    expect(n).not.toContain(-14);
  });
  it('valores inválidos são recusados', () => {
    expect(() => regrasArcade({ triangulo: { ganho: 1, vRef: 0.5, pressao: -1 } })).toThrow('triangulo');
    expect(() => regrasArcade({ triangulo: { ganho: 1, vRef: 0.5, pressao: 1, janela: 0 } })).toThrow('triangulo');
    expect(() => regrasArcade({ triangulo: { ganho: 1, vRef: 0.5, desgaste: -0.1 } })).toThrow('triangulo');
  });
  it('o choque controlado com as chaves em 0 é bit a bit o de antes', () => {
    const a = arcadeDaRodada(dados, compilarArcade(dados), [A, B]);
    const b = arcadeDaRodada(dados, { ...a, regras: { ...a.regras, triangulo: { ganho: 0, vRef: 0.5, pressao: 0, desgaste: 0 } } }, [A, B]);
    expect(choqueControlado(dados, A, B, b)).toEqual(choqueControlado(dados, A, B, a));
  });
});

describe('pressão: o estado', () => {
  const r = regrasArcade({ triangulo: { ganho: 0, vRef: 0.5, pressao: 1, janela: 1 } });
  it('só choque novo soma; ticks seguidos do mesmo choque não; cai linear; satura em 3', () => {
    const p = novoEstadoPressao(2);
    expect(fatorPressao(r, p, 0)).toBe(1);
    for (let t = 10; t < 15; t++) registrarChoque(r, p, 0, t);
    expect(p.pressao[0]).toBe(1);
    expect(fatorPressao(r, p, 0)).toBe(2);
    esfriar(r, p, 0.25);
    expect(p.pressao[0]).toBeCloseTo(0.75, 12);
    for (let t = 30; t < 50; t += 2) registrarChoque(r, p, 0, t);
    expect(fatorPressao(r, p, 0)).toBe(4);
    expect(fatorPressao(r, p, 1)).toBe(1);
  });
});

describe('desgaste: o contato lento tira giro', () => {
  it('a 0,1 m/s (devagar) tira giro a mais dos dois; a 1 m/s (de frente) quase nada', () => {
    const g = (t: Record<string, number>, v: number) => { // sem rampa: o 1º choque já tira o dano extra
      const a = arcadeDaRodada(dados, com(t), [A, B]);
      return choqueControlado(dados, A, B, { ...a, regras: { ...a.regras, danoRampa: 0 } }, v);
    };
    const d = { 'arcade.triangulo.desgaste': 1 };
    const lento0 = g({}, 0.1), lento1 = g(d, 0.1), rapido0 = g({}, 1), rapido1 = g(d, 1);
    expect(lento1.atacante).toBeGreaterThan(lento0.atacante);
    expect(lento1.alvo).toBeGreaterThan(lento0.alvo);
    expect(rapido1.alvo - rapido0.alvo).toBeLessThan((lento1.alvo - lento0.alvo) / 2);
  });
});
