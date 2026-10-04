// claude---(perda-de-giro) a roda raspando o talude devolve o mesmo desconto da ponta (toggle arcade.giro.parede, desligado)
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { numerosArcade, regrasArcade } from '../../src/sim/arcade.ts';
import { giro } from '../../src/sim/corpo.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';

// claude---(testes-padroes) padrão do dono 04-10-2026: o Atributos v3 (notas 0–10) é o padrão; este arquivo confere a escala antiga de 0–2, então fixa o modelo 0
const padrao = await carregarDadosNode();
const dados: typeof padrao = { ...padrao, tuning: { ...padrao.tuning, 'arcade.atributos.modelo': 0 } };

describe('giroParede (arcade.giro.parede)', () => {
  it('desligado por padrão: nada entra nas regras e o hash é o de antes', () => {
    expect(dados.tuning['arcade.giro.parede']).toBe(0);
    const base = compilarArcade(dados).regras;
    expect(base.giroParede).toBeUndefined();
    expect(numerosArcade(regrasArcade({ ...base, giroParede: false }))).toEqual(numerosArcade(base));
  });

  it('ligado no tuning entra nas regras e no hash, marcado com −10', () => {
    const ligado = compilarArcade({ ...dados, tuning: { ...dados.tuning, 'arcade.giro.parede': 1 } }).regras;
    expect(ligado.giroParede).toBe(true);
    expect(numerosArcade(ligado).slice(-2)).toEqual([-10, 1]);
  });

  it('na semente 973229 (L-Drago × Fusion Hades, BB-10) o L-Drago chega a 2 s com mais giro do que sem a regra', () => {
    const ctx = criarContexto(dados, 'bb10');
    const giroEm2s = (giroParede: boolean): number => {
      const base = compilarArcade(dados);
      const arcade = giroParede ? { ...base, regras: regrasArcade({ ...base.regras, giroParede: true }) } : base;
      const r = novaRodada(ctx, 'l-drago-destroy-f-s', 'fusion-hades-ad145swd', 973229, arcade);
      while (!r.resultado && r.mundo.tick * r.mundo.dt < 2) avancar(r, ctx);
      return Math.abs(giro(r.mundo.corpos[0]!));
    };
    // medido (04-10-2026): 2390 rpm sem a regra, 3139 rpm com ela; folga de 100 rpm
    expect(giroEm2s(true) - giroEm2s(false)).toBeGreaterThan((100 * 2 * Math.PI) / 60);
  });
});
