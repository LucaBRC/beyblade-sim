// claude---(a1-colunas)
// O fim da rodada do Impacto (só o blackout: a câmera lenta saiu em 07-10-2026), à parte de impacto-arena.test.ts pelo limite de 200 linhas.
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
  it('sem câmera lenta (07-10-2026): o fim só escurece; não há ritmo do render nem as constantes da câmera lenta e do replay', () => {
    const f = new FimRodada();
    f.disparar();
    expect(Object.keys(FIM).sort()).toEqual(['blackout', 'hemi', 'sol']);
    expect((f as unknown as { ritmo?: unknown }).ritmo).toBeUndefined();
    f.passo(10); // muito depois: o blackout acabou e nada mais mexe nas luzes
    expect([f.fatorHemi(), f.fatorSol()]).toEqual([1, 1]);
  });
  it('o relógio do render não tem mais ritmo (a câmera lenta não compila): acompanha o sim, até 1,5× para alcançar', () => {
    const rel = new RelogioVisual();
    rel.tRender = 0;
    expect('ritmo' in rel).toBe(false);
    expect(rel.avancar(0.1, 1, 1)).toBeCloseTo(0.1 * TAXA_ALCANCE, 12);
  });
});
