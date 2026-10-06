// claude---(golpe-final) o replay instantâneo do golpe final (?golpeFinal=1, desligado): achar o golpe que decidiu e voltar o render
// até ele sem tocar no sim
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto, novaRodada, CADA_CONTATO } from '../../src/tools/visao/batalha.ts';
import type { Choque } from '../../src/tools/visao/batalha.ts';
import type { Fato } from '../../src/sim/comandos.ts';
import { DT, hashMundo } from '../../src/sim/mundo.ts';
import { limiaresDe } from '../../src/tools/visao/vfx/niveis.ts';
import { NucleoVfx } from '../../src/tools/visao/vfx/nucleo.ts';
import type { Evento } from '../../src/tools/visao/vfx/evento.ts';
import { golpeDecisivo, inicioDoReplay, ANTES_DO_GOLPE, JANELA_GOLPE } from '../../src/tools/visao/impacto/golpe-final.ts';

const choque = (tick: number, impulso: number): Fato => ({ tick, tipo: 'choque', a: 0, b: 1, impulso, materiais: ['metal', 'metal'] });
const saiu = (tick: number): Fato => ({ tick, tipo: 'saiu', corpo: 1, saida: 0 });

describe('golpeDecisivo', () => {
  it('o choque mais forte (≥ limiar) até a janela antes do fim, não o último; o pedido sem teto (impulsoLivre) é o que conta', () => {
    const fatos = [
      choque(5000, 0.5), choque(9900, 0.01), { ...choque(9950, 0.005), impulsoLivre: 0.08 } as Fato, choque(9990, 0.006), choque(9995, 0.002), saiu(10000)
    ];
    expect(golpeDecisivo(fatos, 10000, 0.004)).toBe(9950); // o 0,5 do tick 5000 fica fora da janela
    expect(golpeDecisivo([choque(9980, 0.05), choque(9990, 0.05), saiu(10000)], 10000, 0.004)).toBe(9990); // empate: o mais recente
  });
  it('nada forte na janela (sleep-out sozinho): null; e o que vem depois do fim não conta', () => {
    const n = Math.round(JANELA_GOLPE / DT);
    expect(golpeDecisivo([choque(1000 - n - 1, 0.5), saiu(1000)], 1000, 0.026)).toBeNull();
    expect(golpeDecisivo([choque(1001, 0.5)], 1000, 0.026)).toBeNull();
  });
  it('o replay começa ANTES_DO_GOLPE antes, nunca antes do tick 0', () => {
    expect(inicioDoReplay(1000)).toBe(1000 - Math.round(ANTES_DO_GOLPE / DT));
    expect(inicioDoReplay(10)).toBe(0);
  });
});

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
});
