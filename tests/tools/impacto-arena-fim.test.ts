// claude---(a1-colunas)
// O fim da rodada do Impacto (blackout e câmera lenta), à parte de impacto-arena.test.ts pelo limite de 200 linhas.
import { describe, expect, it } from 'vitest';
import { FIM, FimRodada } from '../../src/tools/visao/impacto/fim-rodada.ts';
import { RelogioVisual, TAXA_ALCANCE } from '../../src/tools/visao/vfx/relogio.ts';

describe('fim da rodada', () => {
  it('blackout: −55% na ambiente e −50% na principal, de volta em 0,55 s', () => {
    const f = new FimRodada();
    expect(f.fatorHemi()).toBe(1);
    f.disparar();
    expect(f.fatorHemi()).toBeCloseTo(0.45, 12); expect(f.fatorSol()).toBeCloseTo(0.5, 12);
    f.passo(FIM.blackout);
    expect(f.fatorHemi()).toBe(1); expect(f.fatorSol()).toBe(1);
  });
  it('câmera lenta só do render: 0,35× por 1,15 s, depois acelera sem salto e alcança o sim', () => {
    const rel = new RelogioVisual(), f = new FimRodada(), dt = 1 / 60;
    let tSim = 2, ritmo = 0;
    rel.tRender = tSim;
    f.disparar();
    let maxVel = 0, minVel = 9, anterior = rel.tRender, alcancou = -1, salto = 0, velAnt = 1;
    for (let q = 0; q < 60 * 8; q++) {
      rel.ritmo = f.ritmo();
      tSim += dt; // o sim anda no ritmo de sempre
      rel.avancar(dt, 1, tSim);
      f.passo(dt);
      const vel = (rel.tRender - anterior) / dt;
      if (q < 60) { maxVel = Math.max(maxVel, vel); minVel = Math.min(minVel, vel); }
      if (q > 0 && alcancou < 0 && tSim - rel.tRender > 1e-6) salto = Math.max(salto, Math.abs(vel - velAnt));
      velAnt = vel; anterior = rel.tRender;
      if (alcancou < 0 && rel.ritmo === null && tSim - rel.tRender < 1e-9) alcancou = q * dt;
      ritmo = Math.max(ritmo, tSim - rel.tRender);
    }
    expect(minVel).toBeCloseTo(FIM.lento, 9); expect(maxVel).toBeCloseTo(FIM.lento, 9);
    expect(ritmo).toBeLessThan(1); // atraso máximo ~0,9 s de sim: dentro do anel de poses (2 s)
    expect(salto).toBeLessThan(0.1); // até alcançar, a velocidade do render muda aos poucos (a rampa); ao encostar, volta a 1×
    expect(alcancou).toBeGreaterThan(FIM.segura);
    expect(alcancou).toBeLessThan(5);
    expect(rel.tRender).toBeCloseTo(tSim, 9);
  });
  it('sem fim, o ritmo é nulo e o relógio acompanha o sim como antes (até 1,5× para alcançar)', () => {
    const rel = new RelogioVisual();
    expect(new FimRodada().ritmo()).toBeNull();
    rel.tRender = 0;
    expect(rel.avancar(0.1, 1, 1)).toBeCloseTo(0.1 * TAXA_ALCANCE, 12);
  });
});
