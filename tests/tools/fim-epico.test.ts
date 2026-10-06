// claude---(fim-epico) o fim de rodada encenado (?fimEpico=1 ou ?epico=1, desligado), sem texto na tela: a faixa do resultado só
// depois que o render mostra o fim, e o golpe que decidiu voltando no replay com a reação do fortíssimo
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto, novaRodada, CADA_CONTATO } from '../../src/tools/visao/batalha.ts';
import type { Choque } from '../../src/tools/visao/batalha.ts';
import { DT } from '../../src/sim/mundo.ts';
import { limiaresDe } from '../../src/tools/visao/vfx/niveis.ts';
import { NucleoVfx } from '../../src/tools/visao/vfx/nucleo.ts';
import type { Evento } from '../../src/tools/visao/vfx/evento.ts';
import { EsperaFim, REALCE, RESPIRO, fimEpicoNaUrl } from '../../src/tools/visao/impacto/fim-epico.ts';

const dados = await carregarDadosNode(), ctx = criarContexto(dados);

describe('fim épico', () => {
  it('claude---(decisoes-dono) ligado por padrão; só ?fimEpico=0 desliga (e ?epico=1 liga mesmo assim)', () => {
    expect(fimEpicoNaUrl('')).toBe(true);
    expect(fimEpicoNaUrl('?fimEpico=0')).toBe(false);
    expect(fimEpicoNaUrl('?fimEpico=0&epico=1')).toBe(true);
    expect(fimEpicoNaUrl('?fimEpico=1&semente=3')).toBe(true);
    expect(fimEpicoNaUrl('?epico=1')).toBe(true);
  });
  it('a faixa do resultado espera: armada, só libera RESPIRO s depois que o render chega no tick do fim', () => {
    const e = new EsperaFim();
    expect(e.liberado).toBe(true); // desarmada (opção desligada): como antes
    e.armar(500);
    e.passo(0.5, 400); // o render ainda no replay
    expect(e.liberado).toBe(false);
    e.passo(0.1, 500); // chegou no fim
    expect(e.liberado).toBe(false);
    e.passo(RESPIRO, 520);
    expect(e.liberado).toBe(true);
    e.limpar();
    expect(e.liberado).toBe(true);
  });
  it('no replay, o choque do golpe que decidiu volta com pelo menos REALCE de impulso; os outros, como foram', () => {
    const r = novaRodada(ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 3);
    const n = new NucleoVfx(limiaresDe(dados.vfx!), [0xe0504a, 0x5a8dee], CADA_CONTATO * DT);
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
