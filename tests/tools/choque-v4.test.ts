// claude---(atributos-v4) as contas da medida A (src/tools/diag/choque-v4/resumo.ts): o ajuste log-log e as métricas M1a, M1b, M2, M3 e o J do 2º tick
import { describe, it, expect } from 'vitest';
import { ajusteLog, metricas, resumir } from '../../src/tools/diag/choque-v4/resumo.ts';
import type { Impacto } from '../../src/tools/diag/choque-v4/trabalhador.ts';
import { forcaCandidata, PADRAO_CHOQUE_V4 } from '../../src/regras/arcade-v4-choque.ts';
import { DT } from '../../src/sim/mundo.ts';
import { lerTuning } from '../../src/tools/diag/choque-v4/segmentar.ts';

const imp = (vAp: number, j1: number, jResto = 0, ma = 43.2, mb = 43.2, dv1a = 0.5, dv1b = 0.5): Impacto => (
  { par: 0, semente: 1, t: 0, ma, mb, vAp, j1, jResto, ticks: 1 + (jResto > 0 ? 1 : 0), dva: 9, dvb: 1, dv1a, dv1b, cortado: false, vDeAntes: true }
);

describe('medida A: as contas', () => {
  it('o ajuste log-log acha o expoente de uma lei de potência', () => {
    const pts = [0.1, 0.2, 0.4, 0.8].map((x) => [x, 3 * x ** 1.5] as const);
    expect(ajusteLog(pts).b).toBeCloseTo(1.5, 10);
    expect(ajusteLog(pts).r).toBeCloseTo(1, 10);
  });
  it('J proporcional a μ_red·v dá M1b = 1; J constante (o teto de hoje) dá 0', () => {
    const prop = metricas([0.1, 0.3, 0.6, 0.9].map((v) => imp(v, 0.1 * v)));
    expect(prop.m1b.b).toBeCloseTo(1, 10);
    const plano = metricas([0.1, 0.3, 0.6, 0.9].map((v) => imp(v, 0.0225 + 1e-6 * v)));
    expect(Math.abs(plano.m1b.b)).toBeLessThan(0.01);
  });
  it('M1a conta os impactos com fRef < F < fMax; M2 = J p90/p50; o J do 2º tick em diante ÷ o 1º', () => {
    const k = metricas([imp(0.1, 0.02), imp(0.4, 0.04, 0.08), imp(2, 0.08)]);
    expect(k.m1a).toBeCloseTo(1 / 3, 10); // só 0,4 m/s cai entre 45 e 125 N
    expect(k.restoAcima).toBeCloseTo(1 / 3, 10); // 0,08/0,04 = 2 > 1,5
    expect(k.m2).toBeCloseTo(0.12 / 0.08, 10);
  });
  it('M2 sobre o j1: o J total quantizado (2 ticks no teto) dá 2, o j1 do mesmo jogo dá 1', () => {
    const q = 0.0225, im = [imp(0.3, q), imp(0.3, q), imp(0.3, q), imp(0.3, q), imp(0.3, q, q)];
    const k = metricas(im);
    expect(k.m2j1).toBeCloseTo(1, 10);
    expect(k.m2).toBeCloseTo(2, 10);
  });
  it('M3 = 1 quando o Δv do 1º tick segue 1/m (o mesmo J nos dois lados); o Δv do impacto inteiro (dva/dvb) não entra', () => {
    const k = metricas([imp(0.3, 0.03, 0, 50, 37, 0.03 / 0.05, 0.03 / 0.037)]);
    expect(k.m3).toBeCloseTo(1, 10);
  });
  it('M1a medida: só conta o impacto na faixa linear cujo 1º tick chegou a 0,95·F·dt (o teto segurou)', () => {
    const F = forcaCandidata(PADRAO_CHOQUE_V4, 0.0432, 0.0432, 0.4);
    // o 1º impacto rápido da rodada é a abertura: fica fora do numerador
    const k = metricas([imp(0.5, 1), { ...imp(0.4, 0.95 * F * DT), t: 1 }, { ...imp(0.4, 0.9 * F * DT), t: 2 }, { ...imp(0.1, 1), t: 3 }]);
    expect(k.m1a).toBeCloseTo(3 / 4, 10);
    expect(k.m1aSegurou).toBeCloseTo(1 / 4, 10);
  });
  it('M1a medida: a abertura sai do numerador (o denominador fica com todos); ela é o 1º impacto com v_ap ≥ vmin da rodada', () => {
    const P = PADRAO_CHOQUE_V4, F = forcaCandidata(P, 0.0432, 0.0432, 0.4), segura = 0.95 * F * DT;
    // rodada 1: um impacto lento (não abre), a abertura (segurou, mas não conta) e um impacto comum que segurou
    const r1 = [imp(0.1, 1), { ...imp(0.4, segura), t: 1 }, { ...imp(0.4, segura), t: 2 }];
    expect(metricas(r1).m1aSegurou).toBeCloseTo(1 / 3, 10);
    // o teto da abertura (45 N) não conta como 'a lei segurou', mesmo com F acima dele
    expect(metricas([imp(0.4, 0.95 * P.fAbertura * DT)]).m1aSegurou).toBe(0);
    // outra rodada (semente 2) tem a sua abertura
    expect(metricas([...r1, { ...imp(0.4, segura), semente: 2, t: 5 }]).m1aSegurou).toBeCloseTo(1 / 4, 10);
    // com aberturaS = 3 s, o que vem antes de 3 s também sai do numerador
    expect(metricas(r1, { ...P, aberturaS: 3 }).m1aSegurou).toBe(0);
  });
  it('informação: ticks máximos, J em impactos > 6 ticks e a M2 fora da abertura', () => {
    const q = 0.0225;
    const im = [{ ...imp(0.5, q), ticks: 9, jResto: 3 * q }, { ...imp(0.3, q), t: 1 }, { ...imp(0.3, 2 * q), t: 2 }, { ...imp(0.3, q), t: 3 }];
    const k = metricas(im);
    expect(k.ticksMax).toBe(9);
    expect(k.jLongos).toBeCloseTo(4 / 8, 10); // 4q de 8q
    expect(k.m2ForaAbertura).toBeCloseTo(2, 10); // sem a abertura: q, 2q, q → p90/p50 = 2
  });
  it('o resumo traz o segurou por faixa e a tabela por par', () => {
    const md = resumir([imp(0.5, 1), { ...imp(0.6, 1), t: 1 }, { ...imp(0.1, 0.01), t: 2, par: 1 }], 'teste');
    expect(md).toContain('segurou: j1 ≥ 0,95·F·dt');
    expect(md).toContain('| 0.5–1 | 2 |');
    expect(md).toContain('100% de 1');
    expect(md).toContain('| par (informação) |');
  });
  it('os impactos cortados pelo fim da rodada entram e são contados', () => {
    const k = metricas([{ ...imp(0.4, 0.02), cortado: true }, imp(0.4, 0.02)]);
    expect(k.cortados).toBe(1);
    expect(k.n).toBe(2);
  });
});

// claude---(atributos-v4) a segmentação em impactos (pedido do revisor, passo 2)
import { segmentar } from '../../src/tools/diag/choque-v4/segmentar.ts';
describe('medida A: segmentar (a definição do arcade-coice)', () => {
  const J = 0.02;
  it('moagem com buraco curto (< 6) é um impacto só', () => {
    const s = segmentar([J, J, 0, 0, 0, J, J, 0, 0, 0, 0, 0, 0], 6);
    expect(s).toEqual([{ inicio: 0, ultimo: 6, ticks: 4, cortado: false }]);
  });
  it('buraco de 6 rearma: dois impactos', () => {
    const s = segmentar([J, 0, 0, 0, 0, 0, 0, J, J, 0, 0, 0, 0, 0, 0], 6);
    expect(s.map((x) => [x.inicio, x.ticks])).toEqual([[0, 1], [7, 2]]);
  });
  it('o impacto que a rodada corta sai marcado', () => {
    const s = segmentar([0, J, J, 0, 0], 6);
    expect(s).toEqual([{ inicio: 1, ultimo: 2, ticks: 2, cortado: true }]);
  });
  it('sem impulso, nenhum impacto', () => { expect(segmentar([0, 0, 0], 6)).toEqual([]); });
});

describe('medida A: o --tuning só aceita chave do catálogo', () => {
  const chaves = ['arcade.atributos.modelo', 'arcade.forcaChoque'];
  it('lê chave=valor', () => {
    expect(lerTuning('arcade.atributos.modelo=2,arcade.forcaChoque=60', chaves)).toEqual({ 'arcade.atributos.modelo': 2, 'arcade.forcaChoque': 60 });
    expect(lerTuning('', chaves)).toEqual({});
  });
  it('recusa chave fora do catálogo (a medida que mediria o v3 com outro nome)', () => {
    expect(() => lerTuning('arcade.v4.choque.fMax=100', chaves)).toThrow(/arcade\.v4\.choque\.fMax/);
  });
  it('recusa valor que não é número', () => {
    expect(() => lerTuning('arcade.forcaChoque=abc', chaves)).toThrow(/arcade\.forcaChoque/);
  });
});
