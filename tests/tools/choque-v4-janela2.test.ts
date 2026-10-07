// claude---(atributos-v4) as ferramentas da janela 2: a A2 (ring-out na abertura), a energia do tombo e a guarda do --tuning nas outras diags
import { describe, it, expect } from 'vitest';
import { abertura, gDoTick, linhasAberturaTombo, tomboDoTick } from '../../src/tools/diag/choque-v4/abertura-tombo.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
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

describe('o g do T3 (2ª crítica da janela 2)', () => {
  it('é o fatorEquilibrio × fatorDefesa do equilibrar, o maior dos 2; sem o equilíbrio, 1', async () => {
    const d = await carregarDadosNode();
    // claude---(atributos-v4) β_I 2 fixo aqui (o padrão virou 1): o caso do 1,76 cru
    const t = { ...d.tuning, 'arcade.atributos.modelo': 2, 'arcade.v4.tombo.inclinacao': 2 };
    const r = { ...compilarArcade({ ...d, tuning: t }).regras, corpos: [{ atk: 1, def: 0.8, sta: 1 },
      { atk: 1, def: 1.2, sta: 1 }] };
    const L = [{ x: 0, y: 3, z: 0 }, { x: 0, y: 1, z: 0 }];
    // corpo 0: 1 + 2·(3 − 1)/4 = 2 → preso 1,6; × (1 − 0,5·(0,8 − 1)) = 1,1 → 1,76 cru. O corpo 1: 0,4 (preso) × 0,9
    // claude---(atributos-v4) o gMax 1,5 do padrão (Crivo, 2ª rodada): aplica 1,5 e marca o teto; com 2,24 (sem teto) volta o 1,76
    expect(gDoTick(r, [null, null], L)).toEqual({ g: 1.5, noTeto: true });
    const semTeto = gDoTick({ ...r, v4: { ...r.v4!, tombo: { ...r.v4!.tombo!, gMax: 2.24 } } }, [null, null], L);
    expect(semTeto.g).toBeCloseTo(1.76, 12); expect(semTeto.noTeto).toBe(false);
    expect(gDoTick({ ...r, equilibrio: undefined }, [null, null], L)).toEqual({ g: 1, noTeto: false });
  });
});

describe('o trabalhador grava o que a janela 2 lê', () => {
  it('tFim só na rodada que acabou; tombo e lRazao por impacto', async () => {
    medirPar.dados = await carregarDadosNode();
    const x = medirPar(0, 'storm-pegasus-105rf', 'rock-leone-145wb', 1, 1, { 'arcade.atributos.modelo': 2 });
    expect(x.rodada.tFim === undefined || x.rodada.tFim <= 1).toBe(true);
    expect(x.impactos.length).toBeGreaterThan(0);
    for (const i of x.impactos) { expect(i.tombo).toBeGreaterThanOrEqual(0); expect(i.lRazao).toBeGreaterThan(0); 
      expect(i.g).toBeGreaterThan(0); expect(i.g).toBeLessThanOrEqual(1.5);
    }
  });
});
