// claude---(golpes-no-jogo) os interruptores do painel F da batalha valem por cima do `ligado` do tuning
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { compilarControles } from '../../src/content/compilar-controles.ts';
import { golpeLigado } from '../../src/game/controles-tipos.ts';
import { comLigados, criarControlador } from '../../src/tools/controles/controlador.ts';

const dados = await carregarDadosNode();
const regras = compilarArcade(dados).regras;
const BASE = compilarControles(dados)!;

describe('painel F: golpes em teste', () => {
  it('sem interruptor, vale o tuning (todos desligados): sem controlador', () => {
    expect(criarControlador(dados, regras, 1, [false, true], false)).toBeNull();
    expect(criarControlador(dados, regras, 1, [false, true], false, {})).toBeNull();
  });

  it('ligar a Investida no painel cria o controlador; os outros golpes seguem desligados e o 2P é humano', () => {
    const c = criarControlador(dados, regras, 1, [false, true], false, { investida: true, bloqueio: false, desvio: false, cpu: false })!;
    expect(c).not.toBeNull();
    expect(c.controles.cpuDo(1)).toBe(false);
  });

  it('cada golpe tem o seu interruptor; o do painel ganha do tuning nos dois sentidos', () => {
    const p = comLigados(BASE, { bloqueio: true, desvio: true });
    expect([golpeLigado(p, 'investida'), golpeLigado(p, 'bloqueio'), golpeLigado(p, 'desvio')]).toEqual([false, true, true]);
    const ligadoNoTuning = { ...BASE, investida: { ...BASE.investida, ligado: 1 } };
    expect(golpeLigado(comLigados(ligadoNoTuning, { investida: false }), 'investida')).toBe(false);
    expect(golpeLigado(comLigados(ligadoNoTuning, {}), 'investida')).toBe(true);
  });

  it('o interruptor da CPU liga a CPU do 2P', () => {
    expect(criarControlador(dados, regras, 1, [false, true], false, { investida: true, cpu: true })!.controles.cpuDo(1)).toBe(true);
  });

  it('fora do modo Arcade (sem dano) não há golpes, mesmo ligados', () => {
    expect(criarControlador(dados, { ...regras, danoEscala: null }, 1, [false, true], false, { investida: true })).toBeNull();
  });
});
