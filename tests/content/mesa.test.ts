// claude---(pos-rodada)
// A mesa compilada do BB-10: tampo na base do estádio, 1,2 m × 0,8 m, chão 0,75 m abaixo, madeira no meio das faixas.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarMesa } from '../../src/content/compilar-mesa.ts';
import { medirParede } from '../../src/content/medir-parede.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';

const dados = await carregarDadosNode();

describe('mesa (data/fisica.ts)', () => {
  it('BB-10: tampo na base, tamanho e queda do meio das faixas, raio do estádio além da parede', () => {
    const m = compilarMesa('bb10', dados)!;
    expect(m.altura).toBe(0);
    expect(m.meiaLargura).toBeCloseTo(0.6, 12);
    expect(m.meiaProfundidade).toBeCloseTo(0.4, 12);
    expect(m.alturaChao).toBeCloseTo(-0.75, 12);
    expect(m.raioEstadio).toBeGreaterThan(medirParede(compilarEstadio('bb10', dados)).externo);
    expect(m.raioEstadio).toBeLessThan(m.meiaProfundidade);
    expect(m.contato.metal.atrito).toBeCloseTo(0.4, 12);
    expect(m.contato.plastico.atrito).toBeCloseTo(0.4, 12);
    expect(m.contato.borracha.atrito).toBeCloseTo(0.825, 12);
  });

  it('sem madeira ou mesa no dado: null', () => {
    const { madeira: _, ...fisica } = dados.fisica!;
    expect(compilarMesa('bb10', { ...dados, fisica })).toBeNull();
  });
});
