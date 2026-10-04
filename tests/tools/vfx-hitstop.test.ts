// claude---(vfx)
// Hitstop congela o RENDER, nunca a física: com o mesmo número de quadros de parede, uma rodada com hitstop e
// outra sem andam os mesmos ticks e acabam com o mesmo hash. O render pede a pose pelo tempo da sim (tRender <= tSim).
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto, novaRodada, CADA_CONTATO } from '../../src/tools/visao/batalha.ts';
import { DT, hashMundo } from '../../src/sim/mundo.ts';
import { Ciclo } from '../../src/tools/visao/vfx/ciclo.ts';
import { NucleoVfx } from '../../src/tools/visao/vfx/nucleo.ts';
import { POR_CORPO } from '../../src/tools/visao/vfx/poses.ts';
import { RelogioVisual, ATRASO_MAXIMO } from '../../src/tools/visao/vfx/relogio.ts';

const ctx = criarContexto(await carregarDadosNode());
const P = 'storm-pegasus-105rf', L = 'meteo-l-drago-lw105lf';
const NUNCA = { leve: 1e9, medio: 2e9, forte: 3e9, fortissimo: 4e9 };
const SEMPRE = { leve: 1e-9, medio: 2e-9, forte: 3e-9, fortissimo: 4e-9 };
const lim = (l: typeof NUNCA) => ({ impulsoBeyBey: l, forcaEstadio: NUNCA, deslizamentoMinimo: 1e9 });
const CORES = [0xe0504a, 0x5a8dee];

function montar(l: typeof NUNCA, semente: number) {
  const rodada = novaRodada(ctx, P, L, semente), nucleo = new NucleoVfx(lim(l), CORES, CADA_CONTATO * DT);
  nucleo.hitstopLigado = true; // claude---(sem-hitstop) o mecanismo continua testado; na tela vem desligado
  nucleo.novaRodada(rodada, ctx);
  return { rodada, nucleo, ciclo: new Ciclo() };
}

describe('hitstop desligado por padrão (claude---(sem-hitstop))', () => {
  it('um choque fortíssimo não congela o render', () => {
    const rodada = novaRodada(ctx, P, L, 5), nucleo = new NucleoVfx(lim(SEMPRE), CORES, CADA_CONTATO * DT);
    nucleo.novaRodada(rodada, ctx);
    const ciclo = new Ciclo();
    for (let q = 0; q < 300; q++) {
      ciclo.quadro(1 / 60, 1, false, rodada, ctx, nucleo);
      expect(nucleo.relogio.congelado).toBe(0);
    }
    expect(nucleo.hitstops).toBe(0);
  });
});

describe('relogio visual', () => {
  it('congela por tempo de parede, depois alcança o sim sem passar dele', () => {
    const r = new RelogioVisual();
    expect(r.avancar(0.016, 1, 1)).toBeCloseTo(0.024, 9);
    expect(r.congelar(0.09, 1)).toBe(false); // o render já está 0,976 s atrás: recusa
    r.tRender = 0.9;
    expect(r.congelar(0.09, 1)).toBe(true);
    for (let i = 0; i < 5; i++) { expect(r.avancar(0.016, 1, 1 + i * 0.016)).toBe(0); }
    expect(r.congelado).toBeGreaterThan(0);
    const antes = r.tRender;
    expect(r.avancar(0.016, 1, 1.5)).toBeGreaterThanOrEqual(0);
    expect(r.avancar(0.016, 1, 1.5)).toBeGreaterThan(0);
    expect(r.tRender).toBeGreaterThan(antes);
    for (let i = 0; i < 200; i++) r.avancar(0.016, 1, 1.5);
    expect(r.tRender).toBe(1.5);
  });
  it('recusa hitstop com o render muito atrás do sim; pausa (escala 0) não anda', () => {
    const r = new RelogioVisual();
    expect(r.congelar(0.1, ATRASO_MAXIMO + 0.01)).toBe(false);
    expect(r.congelar(0.1, 0.1)).toBe(true);
    const p = new RelogioVisual();
    expect(p.avancar(0.016, 0, 5)).toBe(0);
  });
});

describe('hitstop não altera a física', () => {
  it('mesmos ticks e mesmo hash com e sem hitstop; tRender <= tSim e congela de verdade', () => {
    const sem = montar(NUNCA, 5), com = montar(SEMPRE, 5);
    const tickDoRender: number[] = [];
    let congeladosVistos = 0;
    for (let q = 0; q < 420; q++) {
      const a = sem.ciclo.quadro(1 / 60, 1, false, sem.rodada, ctx, sem.nucleo);
      const antes = com.nucleo.relogio.tRender, segurando = com.nucleo.relogio.congelado > 0;
      const b = com.ciclo.quadro(1 / 60, 1, false, com.rodada, ctx, com.nucleo);
      expect(b).toBe(a);
      expect(com.nucleo.relogio.tRender).toBeLessThanOrEqual(com.rodada.mundo.tick * DT + 1e-12);
      if (segurando) { expect(com.nucleo.relogio.tRender).toBe(antes); congeladosVistos++; }
      tickDoRender.push(com.nucleo.tickRender);
    }
    // o sem pode ter o hitstop do ring-out (que é fortíssimo por definição); o com tem um por choque também
    expect(com.nucleo.hitstops).toBeGreaterThan(sem.nucleo.hitstops);
    expect(congeladosVistos).toBeGreaterThan(0);
    expect(com.rodada.mundo.tick).toBe(sem.rodada.mundo.tick);
    expect(hashMundo(com.rodada.mundo)).toBe(hashMundo(sem.rodada.mundo));
    expect(tickDoRender.every((t, i) => i === 0 || t >= (tickDoRender[i - 1] as number))).toBe(true);
  });

  it('o render pede a pose pelo tempo da sim: a do tick que ele mostra é a do mesmo tick sem hitstop', () => {
    const sem = montar(NUNCA, 5), com = montar(SEMPRE, 5);
    let atrasado = 0;
    for (let q = 0; q < 300; q++) {
      sem.ciclo.quadro(1 / 60, 1, false, sem.rodada, ctx, sem.nucleo);
      com.ciclo.quadro(1 / 60, 1, false, com.rodada, ctx, com.nucleo);
      const t = com.nucleo.tickRender;
      if (t < com.rodada.mundo.tick) atrasado++;
      for (let lado = 0; lado < 2; lado++) {
        const o = com.nucleo.poses.indice(t, lado), s = sem.nucleo.poses.indice(t, lado);
        for (let k = 0; k < POR_CORPO; k++) expect(com.nucleo.poses.d[o + k]).toBe(sem.nucleo.poses.d[s + k]);
      }
    }
    expect(atrasado).toBeGreaterThan(0);
  });

  it('fim da rodada: o render alcança o sim e o contato não entra nos fatos do placar', () => {
    // claude---(bacia-bb10) com a bacia a semente 5 vira sleep-out em 91 s; claude---(firmeza-cone) com o Arcade e a firmeza
    // a 4 não termina em 33 s; a 3 termina em 17,6 s (sleep-out) com choque (varredura 1–30)
    // claude---(cambaleio-folga) com a folga de 1° no amortecedor a 3 não termina em 33 s; varrendo 1–30, a 7 é a primeira sleep-out
    // (12,8 s) com choque e sem contato nos fatos
    const { rodada, nucleo, ciclo } = montar(SEMPRE, 7);
    for (let q = 0; q < 2000 && !rodada.resultado; q++) ciclo.quadro(1 / 60, 1, false, rodada, ctx, nucleo);
    expect(rodada.resultado).not.toBeNull();
    for (let q = 0; q < 60; q++) ciclo.quadro(1 / 60, 1, false, rodada, ctx, nucleo);
    expect(nucleo.relogio.tRender).toBeCloseTo(rodada.mundo.tick * DT, 9);
    expect(rodada.fatos.some((f) => f.tipo === 'contato')).toBe(false);
    expect(rodada.fatos.some((f) => f.tipo === 'choque')).toBe(true);
  });
});
