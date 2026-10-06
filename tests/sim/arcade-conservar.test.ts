// claude---(ganho-giro) a energia mecânica nunca sobe num choque (toggle arcade.giro.conservar)
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { numerosArcade, regrasArcade } from '../../src/regras/arcade.ts';
import { subidaNoChoque } from './arcade-conservar-cena.ts';

const dados = await carregarDadosNode();
// ajustes da janela J do relato do dono: choque 75 N, giro da ponta 0,30 e da pancada 0,40; sem dano extra (ele só tira giro)
const janela = { forcaChoque: 75, giroPonta: 0.3, giroPancada: 0.4 };
// J: tolerância numérica = 1e-6 J, ~1e-6 da energia dos dois beys (~1 J): cobre o arredondamento de uns 1e4 contas em ponto flutuante.
// Medido nesta cena (ΔE do pior tick com contato, 0,5 / 1 / 2 m/s): física pura −0,049 / −0,007 / −0,044 J; janela J sem o toggle
// +0,057 / +0,014 / +0,007 J (sobe); com o toggle −7,7e-5 / −7,5e-5 / −7,8e-5 J. (Na batalha inteira o solver sozinho chegou a +4,7e-4 J
// em 2 de 141 choques com o chão curvo; aquilo é o solver, não a devolução, e fica fora deste teste de cena plana.)
const TOL = 1e-6;

describe('a energia mecânica nunca sobe num choque (giros opostos)', () => {
  it('controle: a física pura (sem as regras) não cria energia', () => {
    const r = subidaNoChoque(dados, {});
    expect(r.ticks).toBeGreaterThan(0);
    expect(r.maior).toBeLessThanOrEqual(TOL);
  });

  it('com a devolução da batida (giroPancada 0,4) e SEM o toggle, a energia sobe: a falha reproduzida', () => {
    const r = subidaNoChoque(dados, janela);
    expect(r.maior).toBeGreaterThan(TOL);
  });

  it('com o toggle ligado a energia não sobe, na velocidade do relato e em outras', () => {
    for (const velocidade of [0.5, 1, 2]) {
      const r = subidaNoChoque(dados, { ...janela, conservarEnergia: true }, velocidade);
      expect(r.ticks).toBeGreaterThan(0);
      expect(r.maior).toBeLessThanOrEqual(TOL);
    }
  });

  it('o toggle desligado não entra no hash; ligado entra, marcado com −8', () => {
    expect(numerosArcade(regrasArcade(janela))).toEqual(numerosArcade(regrasArcade({ ...janela, conservarEnergia: false })));
    expect(numerosArcade(regrasArcade({ ...janela, conservarEnergia: true })).slice(-2)).toEqual([-8, 1]);
  });
});
