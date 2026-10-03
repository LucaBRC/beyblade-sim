// claude---(sfx-gemini)
import { describe, it, expect } from 'vitest';
import IMPACTOS from '../../data/vfx/impactos.ts';
import { limiaresDe } from '../../src/tools/visao/vfx/niveis.ts';
import { alimentarRaspao, ganhoRaspao, CANAL_RASPAO_VAZIO } from '../../src/tools/visao/sfx/raspao.ts';
import type { Evento } from '../../src/tools/visao/vfx/evento.ts';

const LIMS = limiaresDe(IMPACTOS);

describe('sfx-raspao', () => {
  const evBase: Evento = {
    tipo: 'contato',
    tick: 0, x: 0, y: 0, z: 0, nx: 0, ny: 1, nz: 0,
    magnitude: LIMS.impulsoBeyBey.leve,
    par: 'bey-bey',
    materiais: ['metal', 'metal'],
    deslizamento: 1.0,
    a: 0, b: 1
  };

  it('ignora eventos ponta-chao e que não são contato', () => {
    let c = alimentarRaspao(CANAL_RASPAO_VAZIO, { ...evBase, tipo: 'choque' }, 1, LIMS);
    expect(c.alvo).toBe(0);

    c = alimentarRaspao(CANAL_RASPAO_VAZIO, { ...evBase, par: 'ponta-chao' }, 1, LIMS);
    expect(c.alvo).toBe(0);
  });

  it('cresce o alvo e a taxa com deslizamento e forca', () => {
    const cBaixo = alimentarRaspao(CANAL_RASPAO_VAZIO, { ...evBase, deslizamento: 0.1, magnitude: LIMS.impulsoBeyBey.leve * 0.1 }, 1, LIMS);
    const cAlto = alimentarRaspao(CANAL_RASPAO_VAZIO, { ...evBase, deslizamento: 1.0, magnitude: LIMS.impulsoBeyBey.leve * 2 }, 1, LIMS);

    expect(cAlto.alvo).toBeGreaterThan(cBaixo.alvo);
    expect(cAlto.taxa).toBeGreaterThan(cBaixo.taxa);
  });

  it('borracha abaixa a taxa mas liga flag borracha', () => {
    const cNormal = alimentarRaspao(CANAL_RASPAO_VAZIO, evBase, 1, LIMS);
    const cBorracha = alimentarRaspao(CANAL_RASPAO_VAZIO, { ...evBase, materiais: ['borracha', 'metal'] }, 1, LIMS);

    expect(cBorracha.borracha).toBe(true);
    expect(cBorracha.taxa).toBeLessThan(cNormal.taxa);
  });

  it('cai a zero se passar do limite de janela', () => {
    const c = alimentarRaspao(CANAL_RASPAO_VAZIO, evBase, 1.0, LIMS);
    expect(ganhoRaspao(c, 1.0)).toBeGreaterThan(0);
    expect(ganhoRaspao(c, 1.039)).toBeGreaterThan(0);
    expect(ganhoRaspao(c, 1.050)).toBe(0);
  });
});
