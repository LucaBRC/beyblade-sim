// claude---(ux-efeitos) o NucleoVfx ainda sabe voltar o render a um tick e repassar os eventos dali (rebobinar, com o realce de um choque), sem tocar no sim.
// A tela deixou de usar (07-10-2026: saiu o replay do golpe decisivo junto com a câmera lenta do KO); o núcleo guarda a capacidade, testada aqui.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto, novaRodada, CADA_CONTATO } from '../../src/tools/visao/batalha.ts';
import type { Choque } from '../../src/tools/visao/batalha.ts';
import { DT, hashMundo } from '../../src/sim/mundo.ts';
import { limiaresDe } from '../../src/tools/visao/vfx/niveis.ts';
import { NucleoVfx } from '../../src/tools/visao/vfx/nucleo.ts';
import type { Evento } from '../../src/tools/visao/vfx/evento.ts';

const REALCE = 0.05; // N·s: o impulso mínimo que o choque realçado ganha no replay

const dados = await carregarDadosNode(), ctx = criarContexto(dados), lim = limiaresDe(dados.vfx!);

describe('NucleoVfx.rebobinar', () => {
  it('volta o render, repassa os eventos dali em diante e não mexe no sim; o futuro e o passado longe demais são recusados', () => {
    const rodada = novaRodada(ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 3);
    const n = new NucleoVfx(lim, [0xe0504a, 0x5a8dee], CADA_CONTATO * DT);
    n.novaRodada(rodada, ctx);
    const vistos: Evento[] = [];
    n.aoEvento = (ev) => vistos.push(ev);
    const k: Choque = { ponto: { x: 0, y: 0.01, z: 0 }, normal: { x: 1, y: 0, z: 0 }, tick: 40, impulso: 0.1, materiais: ['metal', 'metal'], a: 0, b: 1 };
    rodada.ultimos = [];
    n.aoTick(rodada, [k]);
    n.quadro(0.2, 1, 0.05); // o render chega a 0,05 s = tick 100: o choque do tick 40 sai
    expect(vistos.map((e) => e.tick)).toEqual([40]);
    const hash = hashMundo(rodada.mundo);
    expect(n.rebobinar(200)).toBe(false); // à frente do render
    expect(n.rebobinar(30)).toBe(true);
    expect(n.relogio.tRender).toBeCloseTo(30 * DT, 12);
    expect(n.tickRender).toBe(30);
    n.quadro(0.2, 1, 0.05);
    expect(vistos.map((e) => e.tick)).toEqual([40, 40]); // passou de novo
    expect(hashMundo(rodada.mundo)).toBe(hash);
    expect(n.rebobinar(-5000)).toBe(false); // antes do que o anel de poses guarda
  });

  it('com realce, o choque do tick pedido volta com pelo menos esse impulso; os outros, como foram', () => {
    const r = novaRodada(ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 3);
    const n = new NucleoVfx(lim, [0xe0504a, 0x5a8dee], CADA_CONTATO * DT);
    n.novaRodada(r, ctx);
    const vistos: Evento[] = [];
    n.aoEvento = (ev) => vistos.push(ev);
    const k = (tick: number, impulso: number): Choque => (
      { ponto: { x: 0, y: 0.01, z: 0 }, normal: { x: 1, y: 0, z: 0 }, tick, impulso, materiais: ['metal', 'metal'], a: 0, b: 1 }
    );
    r.ultimos = [];
    n.aoTick(r, [k(40, 0.01), k(60, 0.005)]);
    n.quadro(0.2, 1, 0.05);
    expect(n.rebobinar(30, { tick: 60, minimo: REALCE })).toBe(true);
    n.quadro(0.2, 1, 0.05);
    expect(vistos.map((e) => [e.tick, e.magnitude])).toEqual([[40, 0.01], [60, 0.005], [40, 0.01], [60, REALCE]]);
  });
});
