// claude---(batalha-semente)
// A rodada da tela de batalha: cada semente dá um lançamento perturbado diferente (posição, ângulo,
// força, giro e fase da roda); a mesma semente repete a partida.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import type { Comando } from '../../src/sim/comandos.ts';

const ctx = criarContexto(await carregarDadosNode());
const P = 'storm-pegasus-105rf', L = 'meteo-l-drago-lw105lf';
const lancamentos = (semente: number): Comando[] => [...novaRodada(ctx, P, L, semente).mundo.fila];

describe('tela de batalha: semente', () => {
  it('mesma semente, mesmos lançamentos; sementes diferentes, lançamentos diferentes', () => {
    expect(lancamentos(5)).toEqual(lancamentos(5));
    expect(lancamentos(5)).not.toEqual(lancamentos(6));
  });

  it('a rodada guarda a semente e lança com fase', () => {
    const r = novaRodada(ctx, P, L, 42);
    expect(r.semente).toBe(42);
    for (const c of r.mundo.fila) expect(c.tipo === 'lancar' && typeof c.params.fase).toBe('number');
  });
});
