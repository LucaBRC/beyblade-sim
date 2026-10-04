// claude---(vfx-gemini-b)
// Testes da direção Faísca e Poeira: matéria física, ritmos de forte e fortíssimo, acento de câmera, ring out vs sleep out e esfriamento.

import { describe, expect, it } from 'vitest';
import { FAISCA_POEIRA } from '../../src/tools/visao/vfx/direcoes/faisca-poeira.ts';
import { Particulas } from '../../src/tools/visao/vfx/direcoes/particulas.ts';
import { Pincel } from '../../src/tools/visao/vfx/direcoes/pincel.ts';
import type { Lance } from '../../src/tools/visao/vfx/direcoes/direcao.ts';

const lanceBase = (sobrepor: Partial<Lance> = {}): Lance => ({
  x: 0.1, y: 0.03, z: -0.05,
  nx: 1, ny: 0, nz: 0,
  lado: 0, cor: [1, 0, 0], outra: [0, 0, 1],
  classe: 'metal', vel: 1.2, vx: 0.8, vz: 0.6,
  piso: 0.01,
  ...sobrepor,
});

describe('direção Faísca e Poeira', () => {
  it('identidade: nome, sigla FP, sem bloom e fita no piso', () => {
    expect(FAISCA_POEIRA.sigla).toBe('FP');
    expect(FAISCA_POEIRA.nome).toBe('Faísca e Poeira');
    expect(FAISCA_POEIRA.palco.bloom).toBeNull();
    expect(FAISCA_POEIRA.fitaNoPiso).toBe(true);
  });

  it('choque: leve não causa tremor; forte dá acento curto de 1,2 mm; fortíssimo tem ritmo de 2,8 mm', () => {
    const luz = new Particulas(200), mat = new Particulas(200), fte = new Particulas(50);
    const p = new Pincel(luz, mat, fte);
    const l = lanceBase();

    // Leve (1)
    const t1 = FAISCA_POEIRA.choque(p, l, 1);
    expect(t1).toBe(0);

    // Forte (3): acento curto de 1,2 mm
    const t3 = FAISCA_POEIRA.choque(p, l, 3);
    expect(t3).toBeCloseTo(0.0012, 5);

    // Fortíssimo (4): acento firme de 2,8 mm e mais partículas (duas fases: luz + matéria)
    const matAntes = mat.n;
    const t4 = FAISCA_POEIRA.choque(p, l, 4);
    expect(t4).toBeCloseTo(0.0028, 5);
    expect(mat.n).toBeGreaterThan(matAntes); // Fase 2 emite detritos na matéria
  });

  it('borracha: sem faíscas metálicas, emite pó escuro e tem tremor reduzido', () => {
    const luz = new Particulas(200), mat = new Particulas(200), fte = new Particulas(50);
    const p = new Pincel(luz, mat, fte);
    const lBorracha = lanceBase({ classe: 'borracha' });

    const luzAntes = luz.n;
    const t4 = FAISCA_POEIRA.choque(p, lBorracha, 4);
    expect(luz.n).toBe(luzAntes); // Nenhuma faísca aditiva emitida na luz
    expect(mat.n).toBeGreaterThan(0); // Emite nuvens escuras e farelo na matéria
    expect(t4).toBeCloseTo(0.0028 * 0.7, 5);
  });

  it('ring out vs sleep out: ring out tem clarão, detritos e acento de 1,8 mm; sleep out não tem tremor nem clarão', () => {
    const luz = new Particulas(200), mat = new Particulas(200), fte = new Particulas(50);
    const p = new Pincel(luz, mat, fte);
    const l = lanceBase();

    // Ring out
    const fteAntes = fte.n;
    const tRo = FAISCA_POEIRA.ringOut(p, l);
    expect(tRo).toBeCloseTo(0.0018, 5);
    expect(fte.n).toBeGreaterThan(fteAntes); // Clarão na frente

    // Sleep out (parou)
    const tParou = FAISCA_POEIRA.parou(p, l);
    expect(tParou).toBe(0); // Sem tremor
  });

  it('pouso e voo: pouso solta anel de poeira e dá thud de 0,5 mm; voo emite rastro colorido', () => {
    const luz = new Particulas(200), mat = new Particulas(200), fte = new Particulas(50);
    const p = new Pincel(luz, mat, fte);
    const l = lanceBase({ cor: [0.2, 0.5, 1] });

    // Voo com força de lançamento
    FAISCA_POEIRA.voo(p, l, 0.8, 0.016);
    expect(luz.n).toBeGreaterThan(0);

    // Primeiro pouso
    const matAntes = mat.n;
    const tPouso = FAISCA_POEIRA.pouso(p, l);
    expect(tPouso).toBeCloseTo(0.0005, 5);
    expect(mat.n).toBeGreaterThan(matAntes); // Anel de poeira
  });
});
