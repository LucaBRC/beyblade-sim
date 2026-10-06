// claude---(batalha-semente)
// A rodada da tela de batalha: cada semente dá um lançamento perturbado diferente (posição, ângulo,
// força, giro e fase da roda); a mesma semente repete a partida.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import type { Comando } from '../../src/sim/comandos.ts';
import { ARCADE_NEUTRO, compilarArcade } from '../../src/content/compilar-arcade.ts'; // claude---(janela-arcade)
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { SEM_ARCADE } from '../../src/regras/arcade.ts';
import { arcadeDaRodada } from '../../src/content/atributos-rodada.ts'; // claude---(firmeza-eixo)
import { perdaPassiva } from '../../src/regras/arcade.ts'; // claude---(firmeza-eixo)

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

// claude---(janela-arcade) "Física pura" da janela arcade: a rodada com ARCADE_NEUTRO; sem o parâmetro, a camada arcade de data/
describe('tela de batalha: física pura', () => {
  it('com ARCADE_NEUTRO o mundo sai sem regras e com o ar da física; sem o parâmetro, com a camada arcade', () => {
    const puro = novaRodada(ctx, P, L, 3, ARCADE_NEUTRO);
    expect(puro.mundo.arcade).toEqual(SEM_ARCADE);
    expect(puro.specs[0].ar.c).toBe(compilarBey(P, ctx.dados).ar.c);
    const arcade = compilarArcade(ctx.dados);
    expect(arcade.escalaAr).not.toBe(1); // o tuning de hoje liga a camada (senão o teste não distingue nada)
    const normal = novaRodada(ctx, P, L, 3);
    expect(normal.mundo.arcade).toEqual(arcadeDaRodada(ctx.dados, arcade, [P, L]).regras); // claude---(firmeza-eixo) com os atributos de cada lado
    // claude---(firmeza-eixo) o STA do lado
    expect(normal.specs[0].ar.c).toBe(compilarBey(P, ctx.dados).ar.c * arcade.escalaAr * perdaPassiva(normal.mundo.arcade, 0));
    expect(lancamentos(3)).toEqual([...puro.mundo.fila]); // o lançamento não depende da camada arcade
  });
});
