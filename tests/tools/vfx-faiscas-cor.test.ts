// claude---(vfx-gemini)
// Teste para conferir a cor das faíscas por nível e material
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto, novaRodada, CADA_CONTATO } from '../../src/tools/visao/batalha.ts';
import type { Choque } from '../../src/tools/visao/batalha.ts';
import { limiaresDe } from '../../src/tools/visao/vfx/niveis.ts';
import { NucleoVfx } from '../../src/tools/visao/vfx/nucleo.ts';
import { DT } from '../../src/sim/mundo.ts';
import { C } from '../../src/tools/visao/vfx/pool.ts';

const dados = await carregarDadosNode();
const ctx = criarContexto(dados);
const lim = limiaresDe(dados.vfx!);
const v = (x: number, y: number, z: number) => ({ x, y, z });

function pronto() {
  const rodada = novaRodada(ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 3);
  const nucleo = new NucleoVfx(lim, [0, 0], CADA_CONTATO * DT);
  nucleo.novaRodada(rodada, ctx);
  return { rodada, nucleo };
}

function rodarChoque(impulso: number, materiais: readonly ['metal' | 'plastico' | 'borracha', 'metal' | 'plastico' | 'borracha']) {
  const { rodada, nucleo } = pronto();
  const choque: Choque = { ponto: v(0, 0.01, 0), normal: v(1, 0, 0), tick: 1, impulso, materiais, a: 0, b: 1 };
  nucleo.aoTick(rodada, [choque]);
  nucleo.quadro(1 / 60, 1, 0.01);
  return nucleo;
}

describe('cores e quantidades das faíscas por material e nível', () => {
  it('choque forte tem faíscas mais claras e menos alaranjadas que o leve', () => {
    const leve = rodarChoque(lim.impulsoBeyBey.leve * 1.1, ['metal', 'metal']);
    const forte = rodarChoque(lim.impulsoBeyBey.forte * 1.1, ['metal', 'metal']);

    expect(leve.camadas.faiscas.n).toBeGreaterThan(0);
    expect(forte.camadas.faiscas.n).toBeGreaterThan(0);

    const lR = leve.camadas.faiscas.d[C.r]!;
    const lG = leve.camadas.faiscas.d[C.g]!;
    const lB = leve.camadas.faiscas.d[C.b]!;

    const fR = forte.camadas.faiscas.d[C.r]!;
    const fG = forte.camadas.faiscas.d[C.g]!;
    const fB = forte.camadas.faiscas.d[C.b]!;

    // Leve é alaranjado/escuro (G menor, B quase zero)
    expect(lR).toBeGreaterThan(lG);
    expect(lG).toBeGreaterThan(lB);

    // Proporção de cor mostra que o forte é mais amarelo/branco (G mais próximo de R)
    expect(fG / fR).toBeGreaterThan(lG / lR);
  });

  it('choque misto tem menos faíscas e mais alaranjadas que metal x metal no mesmo nível', () => {
    const mm = rodarChoque(lim.impulsoBeyBey.forte * 1.1, ['metal', 'metal']);
    const mp = rodarChoque(lim.impulsoBeyBey.forte * 1.1, ['metal', 'plastico']);

    expect(mp.camadas.faiscas.n).toBeGreaterThan(0);
    expect(mp.camadas.faiscas.n).toBeLessThan(mm.camadas.faiscas.n);

    const mmR = mm.camadas.faiscas.d[C.r]!;
    const mmG = mm.camadas.faiscas.d[C.g]!;

    const mpR = mp.camadas.faiscas.d[C.r]!;
    const mpG = mp.camadas.faiscas.d[C.g]!;

    // Misto é mais alaranjado (G menor em proporção ao R)
    expect(mpG / mpR).toBeLessThan(mmG / mmR);
  });

  it('choque borracha x plastico tem zero faíscas', () => {
    const bp = rodarChoque(lim.impulsoBeyBey.forte * 1.1, ['borracha', 'plastico']);
    expect(bp.camadas.faiscas.n).toBe(0);
  });
});
