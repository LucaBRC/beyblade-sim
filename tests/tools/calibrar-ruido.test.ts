// claude---(calibrar-pontas)
import { describe, it, expect } from 'vitest';
import { chanceMedianaEstavel, desvio, media, mediana, quantil, sementesPara } from '../../src/tools/calibrar/estatistica.ts';
import { secaoAurea, secaoAureaAsync } from '../../src/tools/calibrar/busca.ts';
import { autoKO, chavesGravadas, criarMedidor, GIRO_TOMBO_KO } from '../../src/tools/calibrar/medicao.ts';
import { ALVOS, PESO_AUTO_KO, SEMENTES } from '../../src/tools/calibrar/alvos.ts';
import { criarSerial } from '../../src/tools/calibrar/pool.ts';
import type { Saida, Tarefa } from '../../src/tools/calibrar/tarefa.ts';
import { DT } from '../../src/sim/mundo.ts';

describe('calibração: estatística do ruído', () => {
  it('quantil interpola; mediana de par é a média dos do meio', () => {
    expect(mediana([3, 1, 2])).toBe(2);
    expect(mediana([4, 1, 3, 2])).toBe(2.5);
    expect(quantil([0, 10], 0.1)).toBeCloseTo(1, 12);
    expect(media([1, 2, 3])).toBe(2);
    expect(desvio([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(2.138, 3);
  });

  it('sem ruído, 3 sementes bastam; com metade das sementes caindo pela metade, nem 20', () => {
    expect(chanceMedianaEstavel([50, 50, 50, 50], 3)).toBe(1);
    expect(sementesPara([50, 50, 50, 50], [3, 5])).toBe(3);
    const bimodal = [...Array(10).fill(100), ...Array(10).fill(30)];
    expect(sementesPara(bimodal, [3, 5, 8, 10, 15, 20])).toBeNull();
  });

  it('a reamostragem é determinística', () => {
    const xs = [10, 12, 30, 41, 42, 43, 80];
    expect(chanceMedianaEstavel(xs, 5)).toBe(chanceMedianaEstavel(xs, 5));
  });
});

describe('calibração: busca começa no valor EXATO', () => {
  const inicio = 0.00051; // exp(log(0.00051)) = 0.0005100000000000001
  it('versão síncrona avalia f(inicio), não f(exp(log(inicio)))', () => {
    const vistos: number[] = [];
    secaoAurea((x) => { vistos.push(x); return x === inicio ? 0 : 1; }, 2e-5, 1e-3, 3, inicio);
    expect(vistos[0]).toBe(inicio);
  });
  it('versão paralela também, e o início com perda 0 vence', async () => {
    const vistos: number[] = [];
    const r = await secaoAureaAsync(async (x) => { vistos.push(x); return x === inicio ? 0 : 1; }, 2e-5, 1e-3, 3, inicio);
    expect(vistos).toContain(inicio);
    expect(r).toMatchObject({ x: inicio, perda: 0 });
  });
});

describe('calibração: medida por mediana e auto-KO por taxa', () => {
  const bey = 'flame-libra-t125es';
  // segundos de cada semente: 9 normais e um tombo cedo
  const segundos = (s: number) => (s === 2 ? 10 : 300 + s); // dentro da faixa da stamina (250–380 s)
  const exec = criarSerial<Tarefa, Saida>((t) => ({
    giroFinal: t.semente === 2 ? 200 : 4, // a semente 2 tomba girando (KO); as outras param sem giro
    ticks: Math.round(segundos(t.semente) / DT),
    fim: t.semente === 2 ? { tick: 0, tipo: 'parou', corpo: 0, motivo: 'tombou' } as Saida['fim'] : {
      tick: 0, tipo: 'parou', corpo: 0, motivo: 'sem-giro'
    } as Saida['fim'],
  }));

  it('tempoSolo é a mediana; autoKO é a fração das sementes', async () => {
    const m = await criarMedidor(exec, [], () => false, 400).medir(bey, {});
    const ts = SEMENTES.map((s) => Math.round(segundos(s) / DT) * DT);
    expect(m.tempoSolo).toBeCloseTo(mediana(ts), 9);
    expect(m.autoKO).toBeCloseTo(1 / SEMENTES.length, 12);
  });

  it('a perda do auto-KO é PESO × taxa (o tempo da Libra está na faixa)', async () => {
    const med = criarMedidor(exec, [], () => false, 400);
    const faixa = ALVOS.find((a) => a.bey === bey && a.medida === 'tempoSolo')!;
    expect((await med.medir(bey, {})).tempoSolo).toBeGreaterThanOrEqual(faixa.min);
    expect(await med.perda(bey, {})).toBeCloseTo(PESO_AUTO_KO / SEMENTES.length, 12);
  });

  it('autoKO: saiu e tombou girando contam; deitar no fim do giro, sem-giro e teto não', () => {
    expect(autoKO({ tick: 0, tipo: 'saiu', corpo: 0 } as never, 400)).toBe(true);
    expect(autoKO({ tick: 0, tipo: 'parou', corpo: 0, motivo: 'tombou' } as never, 30)).toBe(true); // tombo cedo (xf aos 13 s)
    expect(autoKO({ tick: 0, tipo: 'parou', corpo: 0, motivo: 'tombou' } as never, 16)).toBe(false); // fim de vida (Byxis aos 160 s)
    expect(GIRO_TOMBO_KO).toBeGreaterThan(16);
    expect(GIRO_TOMBO_KO).toBeLessThan(29);
    expect(autoKO({ tick: 0, tipo: 'parou', corpo: 0, motivo: 'sem-giro' } as never, 4)).toBe(false);
    expect(autoKO(null, 0)).toBe(false);
  });
});

describe('calibração: o arquivo gerado não perde chave', () => {
  it('as chaves de hoje fora da busca ficam, as buscadas vêm depois, sem repetir', () => {
    const atuais = ['fisica.arFormato', 'tips.wb.atrito', 'tips.wb.raioGiro'];
    expect(chavesGravadas(atuais, ['tips.wb.raioGiro', 'tips.wd.raioGiro']))
      .toEqual(['fisica.arFormato', 'tips.wb.atrito', 'tips.wb.raioGiro', 'tips.wd.raioGiro']);
  });
});

// claude---(calibrar-pontas) a busca por faixa (o raioGiro de uma ponta)
import { buscarNaFaixa, PASSO_MAX } from '../../src/tools/calibrar/busca-faixa.ts';

describe('calibração: busca do raioGiro pela faixa', () => {
  // tempo = 100 s × (x / 1e-4)^-0,4: cai quando x sobe
  const lei = (x: number) => 100 * (x / 1e-4) ** -0.4;
  const faixaX = { min: 2e-5, max: 1e-3 };

  it('acha um x dentro da faixa em poucas avaliações, começando no valor exato', async () => {
    const vistos: number[] = [];
    const r = await buscarNaFaixa(async (x) => { vistos.push(x); return lei(x); }, faixaX, { min: 150, max: 250 }, 1e-4);
    expect(vistos[0]).toBe(1e-4);
    expect(r.motivo).toBe('dentro');
    expect(r.valor).toBeGreaterThanOrEqual(150);
    expect(r.valor).toBeLessThanOrEqual(250);
    expect(r.pontos.length).toBeLessThanOrEqual(4);
  });

  it('não pula para a borda: cada passo muda x em no máximo PASSO_MAX', async () => {
    const r = await buscarNaFaixa(async (x) => lei(x), faixaX, { min: 40, max: 120 }, 2e-5);
    for (let i = 1; i < r.pontos.length; i++) {
      const f = r.pontos[i]!.x / r.pontos[i - 1]!.x;
      expect(Math.max(f, 1 / f)).toBeLessThanOrEqual(PASSO_MAX * (1 + 1e-12));
    }
    expect(r.motivo).toBe('dentro');
  });

  it('já dentro: uma avaliação só', async () => {
    const r = await buscarNaFaixa(async (x) => lei(x), faixaX, { min: 50, max: 200 }, 1e-4);
    expect(r).toMatchObject({ motivo: 'dentro', x: 1e-4 });
    expect(r.pontos).toHaveLength(1);
  });

  it('inalcançável: avalia a borda exata e diz piso (curto demais mesmo no x mínimo)', async () => {
    const r = await buscarNaFaixa(async (x) => lei(x), faixaX, { min: 900, max: 1000 }, 1e-4);
    expect(r.motivo).toBe('piso');
    expect(r.x).toBe(faixaX.min);
  });

  it('inalcançável pelo outro lado: teto (longo demais mesmo no x máximo)', async () => {
    const r = await buscarNaFaixa(async (x) => lei(x), faixaX, { min: 1, max: 5 }, 1e-4);
    expect(r.motivo).toBe('teto');
    expect(r.x).toBe(faixaX.max);
  });

  it('medida com ruído e inclinação errada no começo ainda converge ou para no limite sem sair da faixa de x', async () => {
    let n = 0;
    const r = await buscarNaFaixa(async (x) => lei(x) * (1 + 0.05 * Math.sin(++n)), faixaX, { min: 60, max: 70 }, 1e-3, 6, -2);
    for (const p of r.pontos) { expect(p.x).toBeGreaterThanOrEqual(faixaX.min); expect(p.x).toBeLessThanOrEqual(faixaX.max); }
    expect(['dentro', 'limite']).toContain(r.motivo);
  });
});
