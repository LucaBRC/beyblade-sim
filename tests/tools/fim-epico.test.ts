// claude---(fim-epico) o fim de rodada encenado (?fimEpico=1, desligado): o título pelo jeito que acabou, a faixa do resultado só
// depois do anúncio, e o golpe que decidiu voltando no replay com a reação do fortíssimo
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto, novaRodada, CADA_CONTATO } from '../../src/tools/visao/batalha.ts';
import type { Choque, Rodada } from '../../src/tools/visao/batalha.ts';
import type { Fato } from '../../src/sim/comandos.ts';
import { DT } from '../../src/sim/mundo.ts';
import { limiaresDe } from '../../src/tools/visao/vfx/niveis.ts';
import { NucleoVfx } from '../../src/tools/visao/vfx/nucleo.ts';
import type { Evento } from '../../src/tools/visao/vfx/evento.ts';
import { ANUNCIO, AnuncioFim, GIRO_TOMBO_KO, KO_DEPOIS_DO_GOLPE, REALCE, fimEpicoNaUrl, textoDoFim } from '../../src/tools/visao/impacto/fim-epico.ts';

const dados = await carregarDadosNode(), ctx = criarContexto(dados);
const rodadaCom = (fatos: Fato[], vencedor: 0 | 1 | null, finalizacao: 'ring-out' | 'sleep-out' | 'empate' | 'tempo'): Rodada => {
  const r = novaRodada(ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 3);
  r.fatos.push(...fatos);
  r.resultado = { vencedor, finalizacao, tick: 500, pontos: 1 };
  return r;
};

describe('fim épico', () => {
  it('a opção só liga com ?fimEpico=1', () => {
    expect(fimEpicoNaUrl('')).toBe(false);
    expect(fimEpicoNaUrl('?fimEpico=1&semente=3')).toBe(true);
  });
  it('o título vem do fato que encerrou: ring out, K.O. (tombou), sleep out, empate e tempo; a cor é a do vencedor', () => {
    expect(textoDoFim(rodadaCom([{ tick: 500, tipo: 'saiu', corpo: 1, saida: 0 }], 0, 'ring-out'))).toEqual({ titulo: 'RING OUT!', cor: '#ff6a63' });
    const tombo = (omega: number, golpe?: number) => { // o corpo 0 parado com este giro (o L fica no eixo, como no tick do fato)
      const antes: Fato[] = golpe === undefined ? [] : [{ tick: golpe, tipo: 'choque', a: 0, b: 1, impulso: 0.01, materiais: ['metal', 'metal'] }];
      const r = rodadaCom([...antes, { tick: 500, tipo: 'parou', corpo: 0, motivo: 'tombou' }], 1, 'sleep-out'), c = r.mundo.corpos[0]!;
      c.L = { x: 0, y: c.spec.I3 * omega, z: 0 };
      return textoDoFim(r)!.titulo;
    };
    const perto = 500 - Math.round((KO_DEPOIS_DO_GOLPE * 0.5) / DT), longe = 500 - Math.round((KO_DEPOIS_DO_GOLPE * 2) / DT);
    expect(tombo(GIRO_TOMBO_KO * 0.75, perto)).toBe('K.O.!'); // derrubado por um golpe, mesmo com pouco giro
    expect(tombo(GIRO_TOMBO_KO * 1.5)).toBe('AUTO-KO!'); // tombou girando sem golpe
    expect(tombo(GIRO_TOMBO_KO * 0.75, longe)).toBe('SLEEP OUT!'); // deitou no fim do giro, golpe muito antes
    expect(textoDoFim(rodadaCom([{ tick: 500, tipo: 'parou', corpo: 0, motivo: 'sem-giro' }], 1, 'sleep-out'))).toEqual({ titulo: 'SLEEP OUT!', cor: '#7aa6ff' });
    expect(textoDoFim(rodadaCom([], null, 'empate'))!.titulo).toBe('EMPATE!');
    expect(textoDoFim(rodadaCom([], 0, 'tempo'))!.titulo).toBe('TEMPO!');
  });
  it('a faixa do resultado espera: armado, só libera ANUNCIO.libera s depois que o render chega no tick do fim', () => {
    const a = new AnuncioFim();
    expect(a.liberado).toBe(true); // desarmado (opção desligada): como antes
    a.armar(500, { titulo: 'RING OUT!', cor: '#fff' });
    a.passo(0.5, 400); // o render ainda no replay
    expect(a.liberado).toBe(false);
    a.passo(0.1, 500); // chegou: aparece
    expect(a.liberado).toBe(false);
    a.passo(ANUNCIO.libera, 520);
    expect(a.liberado).toBe(true);
    a.limpar();
    expect(a.liberado).toBe(true);
  });
  it('no replay, o choque do golpe que decidiu volta com pelo menos REALCE de impulso; os outros, como foram', () => {
    const r = novaRodada(ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 3);
    const n = new NucleoVfx(limiaresDe(dados.vfx!), [0xe0504a, 0x5a8dee], CADA_CONTATO * DT);
    n.novaRodada(r, ctx);
    const vistos: Evento[] = [];
    n.aoEvento = (ev) => vistos.push(ev);
    const k = (tick: number, impulso: number): Choque => ({ ponto: { x: 0, y: 0.01, z: 0 }, normal: { x: 1, y: 0, z: 0 }, tick, impulso, materiais: ['metal', 'metal'], a: 0, b: 1 });
    r.ultimos = [];
    n.aoTick(r, [k(40, 0.01), k(60, 0.005)]);
    n.quadro(0.2, 1, 0.05);
    expect(n.rebobinar(30, { tick: 60, minimo: REALCE })).toBe(true);
    n.quadro(0.2, 1, 0.05);
    expect(vistos.map((e) => [e.tick, e.magnitude])).toEqual([[40, 0.01], [60, 0.005], [40, 0.01], [60, REALCE]]);
  });
});
