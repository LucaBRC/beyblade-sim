// claude---(perda-de-giro) a roda raspando o talude devolve o mesmo desconto da ponta (toggle arcade.giro.parede, desligado)
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { numerosArcade, regrasArcade } from '../../src/regras/arcade.ts';
import { giro } from '../../src/sim/corpo.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { lancamento } from '../../src/tools/bancada/lancamentos.ts'; // claude---(cenarios-explicitos)

// claude---(testes-padroes) padrão do dono 04-10-2026: o Atributos v3 (notas 0–10) é o padrão; este arquivo confere a escala antiga de 0–2, então fixa o modelo
// 0
const padrao = await carregarDadosNode();
// claude---(sta-relativa) e o STA relativo ao elenco: o desconto da parede é o da ponta, que passa pelo STA (perdaPassiva); com a
// vida absoluta, a calibração das pontas (ar 1) levava o STA ao teto, o fator a 1 e a regra não devolvia nada
const dados: typeof padrao = { ...padrao, tuning: { ...padrao.tuning, 'arcade.atributos.modelo': 0, 'arcade.atributos.staRelativa': 1 } };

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

  // claude---(cenarios-explicitos) o L-Drago lançado a 1 m/s rumo à parede (sem a perturbação da semente) em 4 ângulos, e a MEDIANA do
  // ganho: a semente 973229 sozinha mudava de desfecho com qualquer recalibração. O limite é o de antes (100 rpm). Medido (mediana
  // [15°, 30°, 45°, 60°]): master 840 rpm [658 1789 1022 340]; calibrar-pontas 568 rpm [677 612 524 115]
  it('lançado contra a parede (4 ângulos, mediana), o L-Drago (× Fusion Hades, BB-10) chega a 2 s com mais giro do que sem a regra', () => {
    const ctx = criarContexto(dados, 'bb10');
    const giroEm2s = (giroParede: boolean, graus: number): number => {
      const base = compilarArcade(dados);
      const arcade = giroParede ? { ...base, regras: regrasArcade({ ...base.regras, giroParede: true }) } : base;
      const r = novaRodada(ctx, 'l-drago-destroy-f-s', 'fusion-hades-ad145swd', 973229, arcade);
      r.mundo.fila.forEach((c, i) => {
        if (c.tipo !== 'lancar') return;
        const p = lancamento(r.specs[c.corpo]!, c.corpo as 0 | 1, 'normal', ctx.omegaLancador);
        r.mundo.fila[i] = { ...c, params: c.corpo === 0 ? { ...p, direcao: (graus * Math.PI) / 180, velocidade: 1 } : p };
      });
      while (!r.resultado && r.mundo.tick * r.mundo.dt < 2) avancar(r, ctx);
      return Math.abs(giro(r.mundo.corpos[0]!));
    };
    const ganhos = [15, 30, 45, 60].map((g) => giroEm2s(true, g) - giroEm2s(false, g)).sort((a, b) => a - b);
    expect((ganhos[1]! + ganhos[2]!) / 2).toBeGreaterThan((100 * 2 * Math.PI) / 60);
  });

});
