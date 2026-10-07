// claude---(atributos-v4) as ferramentas da janela 2: a A2 (ring-out na abertura), a energia do tombo e a guarda do --tuning nas outras diags
import { describe, it, expect } from 'vitest';
import { abertura, linhasAberturaTombo, tomboDoTick } from '../../src/tools/diag/choque-v4/abertura-tombo.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { medirPar } from '../../src/tools/diag/choque-v4/trabalhador.ts';

describe('A2: o ring-out na abertura', () => {
  it('conta o ring-out até 2 s, o de todos os fins e as rodadas que a medida cortou', () => {
    const a = abertura([{ ringOut: true, tFim: 1.5 }, { ringOut: true, tFim: 2.5 }, { ringOut: false, tFim: 30 }, { ringOut: false }]);
    expect(a).toEqual({ n: 4, cedo: 0.25, ringOut: 0.5, semFim: 1 });
  });
  it('sem rodada, zeros (sem dividir por 0)', () => expect(abertura([])).toEqual({ n: 0, cedo: 0, ringOut: 0, semFim: 0 }));
});

describe('a energia do tombo', () => {
  it('θ = |ΔL_h|/|L| e |L| depois/antes, o maior dos 2 corpos; o ΔL vertical não é tombo', () => {
    const t = tomboDoTick([{ x: 0, y: 10, z: 0 }, { x: 0, y: 5, z: 0 }], [{ x: 1, y: 10, z: 0 }, { x: 0, y: 6, z: 0 }]);
    expect(t.tombo).toBeCloseTo(0.1, 12);
    expect(t.lRazao).toBeCloseTo(1.2, 12);
  });
  it('corpo sem giro não entra', () => expect(tomboDoTick([{ x: 0, y: 0, z: 0 }], [{ x: 1, y: 0, z: 0 }])).toEqual({ tombo: 0, lRazao: 1 }));
  it('as linhas: com --ref, a razão dos p99; sem, avisa', () => {
    const im = [{ tombo: 0.2, lRazao: 1 }], ref = [{ tombo: 0.1, lRazao: 1 }];
    expect(linhasAberturaTombo([], im, ref).join('\n')).toMatch(/\| 2\.000; 1\.000 \|/);
    expect(linhasAberturaTombo([], im).join('\n')).toMatch(/sem --ref/);
  });
});

describe('o trabalhador grava o que a janela 2 lê', () => {
  it('tFim só na rodada que acabou; tombo e lRazao por impacto', async () => {
    medirPar.dados = await carregarDadosNode();
    const x = medirPar(0, 'storm-pegasus-105rf', 'rock-leone-145wb', 1, 1, { 'arcade.atributos.modelo': 2 });
    expect(x.rodada.tFim === undefined || x.rodada.tFim <= 1).toBe(true);
    expect(x.impactos.length).toBeGreaterThan(0);
    for (const i of x.impactos) { expect(i.tombo).toBeGreaterThanOrEqual(0); expect(i.lRazao).toBeGreaterThan(0); }
  });
});
