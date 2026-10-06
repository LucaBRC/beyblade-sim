// claude---(lancamento-forca) a força do lançamento na batalha: desligada não muda nada; ligada escala giro e velocidade e o replay reproduz a partida
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { ARCADE_NEUTRO, compilarArcade } from '../../src/content/compilar-arcade.ts';
import { compilarForca } from '../../src/content/compilar-lancador.ts';
import { criarPrng } from '../../src/core/prng.ts';
import { criarContexto, novaRodada, avancar } from '../../src/tools/visao/batalha.ts';
import { comandosDeLancamento, forcasDaRodada } from '../../src/tools/visao/forca-rodada.ts';
import { comForca, lancamento } from '../../src/tools/bancada/lancamentos.ts';
import { arcadeDoPreset } from '../../src/content/presets-arcade.ts';
import { giro } from '../../src/sim/corpo.ts';
import { hashMundo } from '../../src/sim/mundo.ts';
import { rodarReplay, soleiraDoReplay, type Replay } from '../../src/tools/replay.ts';
import { specTeste } from '../sim/apoio.ts';
import type { Dados } from '../../src/content/carregar.ts';

const dados = await carregarDadosNode();
const comTuning = (t: Record<string, number>): Dados => ({ ...dados, tuning: { ...dados.tuning, ...t } });
const LIGADO = { 'arcade.lancador.ligado': 1 };
const [A, B] = ['storm-pegasus-105rf', 'rock-leone-145wb'] as const;
const hashApos = (d: Dados, ticks: number, cpu?: readonly [boolean, boolean]): string => {
  const ctx = criarContexto(d), r = novaRodada(ctx, A, B, 3, undefined, [], undefined, cpu);
  for (let i = 0; i < ticks; i++) avancar(r, ctx);
  return hashMundo(r.mundo);
};

describe('comForca', () => {
  it('escala o giro e a velocidade; com 1 devolve o mesmo objeto', () => {
    const p = lancamento(specTeste(), 0, 'normal', 500);
    expect(comForca(p, 1)).toBe(p);
    const q = comForca(p, 0.7);
    expect(q.omega).toBeCloseTo(350, 12); expect(q.velocidade).toBeCloseTo(0.35, 12);
    expect(q.inclinacao).toBe(p.inclinacao); expect(q.direcao).toBe(p.direcao);
  });
});

describe('a força na batalha', () => {
  it('desligada (o padrão) é o jogo de antes: força 1 e o mesmo hash, mesmo com a escolha do jogador mexida', () => {
    expect(compilarForca(dados).ligado).toBe(false);
    expect(forcasDaRodada(dados, compilarArcade(dados).lancador, [A, B], 3, [false, true])).toEqual([1, 1]);
    expect(compilarArcade(dados).lancador).toBeUndefined(); // e a camada arcade é a de antes (mesmo JSON de replay)
    const antes = hashApos(dados, 400);
    expect(hashApos(comTuning({ 'arcade.lancador.forcaJogador': 0.6 }), 400)).toBe(antes);
    expect(hashApos(dados, 400, [true, true])).toBe(antes);
  });
  it('ligada: o jogador usa forcaJogador (presa na faixa) e a CPU escolhe pelo estilo', () => {
    const d = comTuning({ ...LIGADO, 'arcade.lancador.forcaJogador': 0.8 });
    const f = compilarForca(d);
    expect(f.ligado).toBe(true); expect(f.jogador).toBe(0.8);
    expect(compilarForca(comTuning({ ...LIGADO, 'arcade.lancador.forcaMin': 0.8, 'arcade.lancador.forcaJogador': 0.6 })).jogador).toBe(0.8); // presa no piso
    const lanc = compilarArcade(d).lancador, [j, c] = forcasDaRodada(d, lanc, [A, B], 3, [false, true]);
    expect(j).toBe(0.8);
    expect(c).toBeGreaterThanOrEqual(f.min); expect(c).toBeLessThanOrEqual(f.max);
    expect(forcasDaRodada(d, lanc, [A, B], 3, [false, true])).toEqual([j, c]); // determinística
    expect(forcasDaRodada(d, ARCADE_NEUTRO.lancador, [A, B], 3, [false, true])).toEqual([1, 1]); // a física pura não tem
  });
  it('ligada: o giro e a velocidade de saída dos dois lados caem com a força, e o hash muda', () => {
    const d = comTuning({ ...LIGADO, 'arcade.lancador.forcaJogador': 0.6 });
    const ctx = criarContexto(d), base = novaRodada(criarContexto(dados), A, B, 3), forte = novaRodada(ctx, A, B, 3);
    avancar(base, ctx); avancar(forte, ctx);
    // ×0,6 do giro, com folga do passo
    forte.mundo.corpos.forEach((c, i) => expect(Math.abs(giro(c))).toBeLessThan(Math.abs(giro(base.mundo.corpos[i]!)) * 0.7));
    expect(hashApos(d, 400)).not.toBe(hashApos(dados, 400));
  });
  it('chega à batalha só pela camada arcade da rodada (ctx com o tuning padrão, como o canal do painel faz); o Realista e a física pura não têm', () => {
    const ctx = criarContexto(dados), arcade = compilarArcade(comTuning({ ...LIGADO, 'arcade.lancador.forcaJogador': 0.6 }));
    const lig = novaRodada(ctx, A, B, 3, arcade, [], undefined, [false, true]), des = novaRodada(ctx, A, B, 3, undefined, [], undefined, [false, true]);
    avancar(lig, ctx); avancar(des, ctx);
    expect(Math.abs(giro(lig.mundo.corpos[0]!))).toBeLessThan(Math.abs(giro(des.mundo.corpos[0]!)) * 0.7);
    const real = arcadeDoPreset(comTuning(LIGADO), 'realista');
    expect(real).not.toBeNull(); expect(real!.lancador).toBeUndefined();
  });
  it('o replay reproduz a partida: os comandos com a força dão o mesmo hash que a rodada ao vivo', () => {
    const d = comTuning({ ...LIGADO, 'arcade.lancador.forcaJogador': 0.7 });
    const ctx = { ...criarContexto(d), mesa: null }, arcade = compilarArcade(d); // sem a mesa: o replay não a tem
    const regras = { ...arcade.regras, danoEscala: null, danoTeto: null, danoRampa: null }; // sem atributos por corpo: o replay compara só o lançamento
    const semDano = { ...arcade, regras };
    const forcas = forcasDaRodada(d, arcade.lancador, [A, B], 5, [false, true]);
    const r = novaRodada(ctx, A, B, 5, semDano, [], undefined, [false, true]);
    const ticks = 600;
    for (let i = 0; i < ticks; i++) avancar(r, ctx);
    const comandos = comandosDeLancamento(r.specs, ctx.omegaLancador, forcas, criarPrng(5));
    const replay: Omit<Replay, 'hashes'> = { beys: [A, B], estadio: 'bb10', semente: 5, comandos, ticks, arcade: semDano, ...soleiraDoReplay('bb10', d) };
    const ultimo = rodarReplay(replay, d).at(-1)!;
    expect(ultimo.hash).toBe(hashMundo(r.mundo));
    expect(forcas[0]).toBe(0.7);
  });
});
