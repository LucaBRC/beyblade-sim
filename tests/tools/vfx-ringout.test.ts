// claude---(vfx-gemini)
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto, novaRodada, CADA_CONTATO } from '../../src/tools/visao/batalha.ts';
import { DT } from '../../src/sim/mundo.ts';
import { limiaresDe } from '../../src/tools/visao/vfx/niveis.ts';
import { NucleoVfx } from '../../src/tools/visao/vfx/nucleo.ts';
import { C } from '../../src/tools/visao/vfx/pool.ts';

const dados = await carregarDadosNode();
const ctx = criarContexto(dados);
const lim = limiaresDe(dados.vfx!);

describe('Ring Out VFX', () => {
  it('evento saiu gera nuvenzinhas, flash e clarão na borda da arena', () => {
    const rodada = novaRodada(ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 3);
    const nucleo = new NucleoVfx(lim, [0xe0504a, 0x5a8dee], CADA_CONTATO * DT);
    nucleo.definirLook(1);
    nucleo.novaRodada(rodada, ctx);

    // Força uma posição fora da arena pro bey 1 (no eixo X)
    const raio = ctx.arena.raioFora;
    const c = rodada.mundo.corpos[1]!;
    c.p = { x: raio * 1.5, y: 0.05, z: 0 };

    rodada.ultimos = [{ tick: 1, tipo: 'saiu', corpo: 1, saida: 0 }];
    nucleo.aoTick(rodada, []);
    nucleo.quadro(1 / 60, 1, 0.02); // Avança pra capturar o evento do tick 1

    // Quantidades (nuvens de poeira e detritos de ring out + 1 flash)
    // No look 1, L.fumaca = 0.6 e L.faiscas = 1
    expect(nucleo.camadas.fumacas.n).toBeGreaterThan(15);
    expect(nucleo.camadas.faiscas.n).toBeGreaterThan(15);
    expect(nucleo.camadas.brilhos.n).toBe(1);

    // Tela: clarão no ponto do evento
    expect(nucleo.sinais.clarao).toBeGreaterThan(0);
    expect(nucleo.sinais.peso).toBeGreaterThan(0);

    // A posição do clarão (sinais lx/lz) deve estar radialmente na borda (distância radial ≈ raio)
    expect(nucleo.sinais.lx).toBeCloseTo(raio, 3);
    expect(nucleo.sinais.lz).toBeCloseTo(0, 3);

    // O flash (primeiro brilho no array) também deve estar na borda
    const d = nucleo.camadas.brilhos.d;
    expect(d[C.x]).toBeCloseTo(raio, 3);
    expect(d[C.z]).toBeCloseTo(0, 3);
  });
});
