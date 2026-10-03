// claude---(arenas-codex)
import { describe, expect, it } from 'vitest';
import { Scene } from 'three';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarEstadioLab } from '../../src/content/compilar-lab.ts';
import { montarEstadio, descartarEstadio } from '../../src/tools/visao/estadio-visao.ts';
import { valoresDaUrl, variante } from '../../src/tools/visao/lab/painel.ts';
import type { ChaoLab } from '../../src/sim/chao-lab.ts';

const dados = await carregarDadosNode();
// Valores bem diferentes dos dados: só podem alterar o lab-padrao.
const sliders = valoresDaUrl('?raio=350&altura=90&aberturas=0&crista=0');

describe('montagem dos estádios sem DOM ou WebGL', () => {
  it.each([...dados.laboratorios.keys()])('%s: monta o dado correto e mostra seu rótulo', (id) => {
    const base = dados.laboratorios.get(id)!;
    const esperado = compilarEstadioLab(id === 'lab-padrao' ? variante(base, sliders) : base, dados.tuning);
    const e = montarEstadio(id, dados, sliders);
    try {
      expect(e.ctx.arena).toEqual(esperado.arena);
      expect((e.ctx.chao as ChaoLab).parametros).toEqual(esperado.parametros);
      expect(e.raio).toBe(esperado.arena.raioFora);
      expect(e.malhas).toHaveLength(2);
      if (id === 'lab-padrao') expect(e.rotulo).toBe('laboratório · parede 90 mm a 90° · 0 aberturas de 16° · piso 350 mm · sem crista');
      else {
        const p = esperado.parametros;
        const altura = Math.round(p.parede!.segmentos[0]!.altura * 1000);
        expect(e.rotulo).toBe(`${base.nome} · parede ${altura} mm · ${esperado.arena.saidas.length} saídas · piso ${Math.round(p.perfil.raioPiso * 1000)} mm`);
      }
    } finally { descartarEstadio(new Scene(), e); }
  });

  it('BB-10 continua em grade e um id não carregado dá erro explícito', () => {
    const e = montarEstadio('bb10', dados, sliders);
    try { expect(e.rotulo).toBe('BB-10'); expect(e.malhas).toHaveLength(2); } // claude---(pos-rodada) o estádio e a mesa
    finally { descartarEstadio(new Scene(), e); }
    expect(() => montarEstadio('lab-ausente', dados, sliders)).toThrow(/lab-ausente.*não carregou/);
  });
});
