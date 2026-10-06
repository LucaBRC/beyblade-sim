// claude---(calibrador-centro)
// A busca por faixa mira o CENTRO, confirma numa 2ª amostra de sementes e reporta o IC da mediana (revisão total, M4).
import { describe, it, expect } from 'vitest';
import { criarPrng, proximo } from '../../src/core/prng.ts';
import { icMediana, mediana } from '../../src/tools/calibrar/estatistica.ts';
import { buscarNaFaixa, FRACAO_CENTRAL } from '../../src/tools/calibrar/busca-faixa.ts';
import type { Amostra } from '../../src/tools/calibrar/busca-faixa.ts';
import { criarMedidor } from '../../src/tools/calibrar/medicao.ts';
import { SEMENTES, SEMENTES_CONFIRMACAO } from '../../src/tools/calibrar/alvos.ts';
import { criarSerial } from '../../src/tools/calibrar/pool.ts';
import type { Saida, Tarefa } from '../../src/tools/calibrar/tarefa.ts';
import { DT } from '../../src/sim/mundo.ts';

// medida falsa: tempo = 100 s × (x / 1e-4)^-0,4 × ruído da semente (fator fixo por semente, ±12%, PRNG semeado)
const lei = (x: number) => 100 * (x / 1e-4) ** -0.4;
const fator = (semente: number) => 1 + 0.12 * (2 * proximo(criarPrng(semente * 7919)) - 1);
const amostraDe = (sementes: readonly number[], vies = 1) => async (x: number): Promise<Amostra> => {
  const valores = sementes.map((s) => lei(x) * fator(s) * vies);
  return { mediana: mediana(valores), valores };
};
const faixaX = { min: 2e-5, max: 1e-3 };
const alvo = { min: 150, max: 250 };
const centro = Math.sqrt(alvo.min * alvo.max);
const meia = Math.log(alvo.max / alvo.min) * FRACAO_CENTRAL / 2;
const xDe = (v: number) => 1e-4 * (v / 100) ** -2.5; // o x em que a lei dá v

describe('calibração: a busca por faixa mira o centro', () => {
  it('partindo de dentro e colado na borda, não para ali: termina no terço central', async () => {
    const inicio = xDe(155); // 155 s: dentro da faixa [150, 250], rente ao piso (o código antigo parava aqui)
    const r = await buscarNaFaixa(amostraDe(SEMENTES), faixaX, alvo, inicio, 6, undefined, amostraDe(SEMENTES_CONFIRMACAO));
    expect(r.pontos[0]!.valor).toBeGreaterThanOrEqual(alvo.min);
    expect(r.pontos[0]!.valor).toBeLessThan(alvo.min * 1.1);
    expect(r.pontos.length).toBeGreaterThan(1);
    expect(r.motivo).toBe('dentro');
    expect(Math.abs(Math.log(r.valor / centro))).toBeLessThanOrEqual(meia + 1e-12);
    expect(r.x).not.toBe(inicio);
  });

  it('já no centro: uma avaliação (mais a confirmação), no x de partida exato', async () => {
    const inicio = xDe(centro);
    const medidas: number[] = [];
    const r = await buscarNaFaixa(
      async (x) => { medidas.push(x); return amostraDe(SEMENTES)(x); }, faixaX, alvo, inicio, 6, undefined, amostraDe(SEMENTES_CONFIRMACAO)
    );
    expect(medidas).toEqual([inicio]);
    expect(r).toMatchObject({ motivo: 'dentro', x: inicio });
  });

  it('a 2ª amostra fora da faixa rejeita o ponto: todo candidato rejeitado vira "instavel", e o escolhido é o rejeitado mais central (com a 2ª amostra)',
    async () => {
    const r = await buscarNaFaixa(amostraDe(SEMENTES), faixaX, alvo, xDe(centro), 4, undefined, amostraDe(SEMENTES_CONFIRMACAO, 1.6)); // 2ª amostra 60% acima
    expect(r.motivo).toBe('instavel');
    expect(r.pontos[0]).toMatchObject({ rejeitado: true });
    expect(r.confirmacao).toBeGreaterThan(alvo.max);
  });

  it('rejeita o 1º candidato e segue: aceita outro x, com a 2ª amostra dentro da faixa', async () => {
    const inicio = xDe(centro);
    const confirmar = async (x: number) => amostraDe(SEMENTES_CONFIRMACAO, x === inicio ? 1.6 : 1)(x); // só o ponto de partida falha
    const r = await buscarNaFaixa(amostraDe(SEMENTES), faixaX, alvo, inicio, 6, undefined, confirmar);
    expect(r.pontos[0]).toMatchObject({ x: inicio, rejeitado: true });
    expect(r.x).not.toBe(inicio);
    expect(r.motivo).toBe('dentro');
    expect(r.confirmacao).toBeGreaterThanOrEqual(alvo.min);
    expect(r.confirmacao).toBeLessThanOrEqual(alvo.max);
  });

  it('sem 2ª amostra o comportamento é o antigo para a confirmação: o candidato central vale (e medidas só com número seguem valendo)', async () => {
    const r = await buscarNaFaixa(async (x) => lei(x), faixaX, alvo, xDe(centro));
    expect(r).toMatchObject({ motivo: 'dentro', confirmacao: null, ic: null });
  });
});

describe('calibração: IC da mediana', () => {
  it('aparece no resultado: as duas amostras juntas (20 sementes), cercando a mediana, determinístico', async () => {
    const roda = () => buscarNaFaixa(amostraDe(SEMENTES), faixaX, alvo, xDe(centro), 6, undefined, amostraDe(SEMENTES_CONFIRMACAO));
    const r = await roda();
    expect(r.ic).not.toBeNull();
    expect(r.ic!.n).toBe(SEMENTES.length + SEMENTES_CONFIRMACAO.length);
    const juntas = [...SEMENTES, ...SEMENTES_CONFIRMACAO].map((s) => lei(r.x) * fator(s));
    expect(r.ic!.baixo).toBeLessThanOrEqual(mediana(juntas));
    expect(r.ic!.alto).toBeGreaterThanOrEqual(mediana(juntas));
    expect(r.ic!.alto).toBeGreaterThan(r.ic!.baixo);
    expect(r.ic).toEqual((await roda()).ic);
  });

  it('icMediana: constante dá o ponto; um valor só dá null; bimodal dá um intervalo largo; mesma semente, mesmo resultado', () => {
    expect(icMediana([5, 5, 5, 5])).toMatchObject({ baixo: 5, alto: 5, n: 4 });
    expect(icMediana([5])).toBeNull();
    const bimodal = [...Array(10).fill(250), ...Array(10).fill(285)]; // o caso do Phantom Orion B:D
    const ic = icMediana(bimodal)!;
    expect(ic.alto - ic.baixo).toBeGreaterThan(30);
    expect(icMediana(bimodal, 0.95, 2000, 7)).toEqual(icMediana(bimodal, 0.95, 2000, 7));
  });
});

describe('calibração: o medidor entrega os tempos e mede a 2ª amostra com as outras sementes', () => {
  it('tempos por semente, e a 2ª amostra não reaproveita o cache da 1ª', async () => {
    const chamadas: number[] = [];
    const exec = criarSerial<Tarefa, Saida>((t) => {
      chamadas.push(t.semente);
      return { ticks: Math.round((100 + t.semente) / DT), giroFinal: 4, fim: { tick: 0, tipo: 'parou', corpo: 0, motivo: 'sem-giro' } as Saida['fim'] };
    });
    const med = criarMedidor(exec, [], () => false, 400);
    const a = await med.medir('bey', {});
    const b = await med.medir('bey', {}, SEMENTES_CONFIRMACAO);
    expect(a.tempos).toHaveLength(SEMENTES.length);
    expect(b.tempos[0]! - a.tempos[0]!).toBeCloseTo(10, 6);
    expect(chamadas).toEqual([...SEMENTES, ...SEMENTES_CONFIRMACAO]);
    await med.medir('bey', {}); // cache
    expect(chamadas).toHaveLength(20);
  });
});
