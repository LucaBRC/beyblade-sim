// claude---(vfx-gemini)
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto, novaRodada, CADA_CONTATO } from '../../src/tools/visao/batalha.ts';
import { DT } from '../../src/sim/mundo.ts';
import { Ciclo } from '../../src/tools/visao/vfx/ciclo.ts';
import { NucleoVfx } from '../../src/tools/visao/vfx/nucleo.ts';
import { limiaresDe } from '../../src/tools/visao/vfx/niveis.ts';

const dados = await carregarDadosNode();
const ctx = criarContexto(dados);
const lim = limiaresDe(dados.vfx!);

describe('Rastro de lançamento', () => {
  it('emite riscos nos primeiros 0,5 s, e o sopro acontece uma vez por bey ativo', () => {
    const rodada = novaRodada(ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 3);
    const nucleo = new NucleoVfx(lim, [0xe0504a, 0x5a8dee], CADA_CONTATO * DT);
    nucleo.novaRodada(rodada, ctx);
    const ciclo = new Ciclo();

    // Roda os primeiros ~0.55s (passa do limite de 0.5)
    for (let q = 0; q < 35; q++) {
      ciclo.quadro(1 / 60, 1, false, rodada, ctx, nucleo);
    }

    const riscosAteLimite = nucleo.lancamento.riscos;

    // Roda mais um tempo para garantir que parou
    for (let q = 0; q < 25; q++) {
      ciclo.quadro(1 / 60, 1, false, rodada, ctx, nucleo);
    }

    const riscosDepois = nucleo.lancamento.riscos;

    // Riscos emitidos na fase inicial
    expect(riscosAteLimite).toBeGreaterThan(20);
    // Não pode ter gerado riscos novos após a fase de lançamento
    expect(riscosDepois).toBe(riscosAteLimite);

    // O sopro acontece no máximo 1 vez por bey (nesse seed, eles tocam)
    expect(nucleo.lancamento.sopros[0]).toBe(1);
    expect(nucleo.lancamento.sopros[1]).toBe(1);
  });
});
