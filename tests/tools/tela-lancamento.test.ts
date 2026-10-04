// claude---(tela-lancamento) a barra de lançamento: agulha, posição → força, faixa verde, "perfeito" e a força travada na rodada (e no replay)
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { forcaDaCpu, PONTO_DO_ESTILO } from '../../src/game/cpu-lancamento.ts';
import { criarContexto, novaRodada, avancar } from '../../src/tools/visao/batalha.ts';
import { forcaDaPosicao, guiaDoBey, MEIA_LARGURA_GUIA, perfeito, posicaoDaAgulha, VELOCIDADE_AGULHA } from '../../src/tools/visao/lancamento/agulha.ts';
import { travarForcas } from '../../src/tools/visao/lancamento/travar.ts';
import { hashMundo } from '../../src/sim/mundo.ts';
import { rodarReplay, soleiraDoReplay, type Replay } from '../../src/tools/replay.ts';
import type { Dados } from '../../src/content/carregar.ts';

const dados = await carregarDadosNode();
const comTuning = (t: Record<string, number>): Dados => ({ ...dados, tuning: { ...dados.tuning, ...t } });
const LIGADO = { 'arcade.lancador.ligado': 1 };
const [A, B] = ['storm-pegasus-105rf', 'rock-leone-145wb'] as const;

describe('a agulha', () => {
  it('vai de 0 a 1 e volta, a 1,15 por segundo', () => {
    const ida = 1 / VELOCIDADE_AGULHA;
    expect(posicaoDaAgulha(0)).toBe(0);
    expect(posicaoDaAgulha(ida / 2)).toBeCloseTo(0.5, 12);
    expect(posicaoDaAgulha(ida)).toBeCloseTo(1, 12);
    expect(posicaoDaAgulha(1.5 * ida)).toBeCloseTo(0.5, 12); // na volta
    expect(posicaoDaAgulha(2 * ida)).toBeCloseTo(0, 12);
    expect(posicaoDaAgulha(2.25 * ida)).toBeCloseTo(0.25, 12); // e vai de novo
    expect(posicaoDaAgulha(-1)).toBe(0);
  });
  it('fica sempre em [0, 1]', () => {
    for (let t = 0; t < 20; t += 0.0137) { const p = posicaoDaAgulha(t); expect(p).toBeGreaterThanOrEqual(0); expect(p).toBeLessThanOrEqual(1); }
  });
});

describe('posição → força', () => {
  it('forcaMin na esquerda, forcaMax na direita, linear no meio e presa', () => {
    expect(forcaDaPosicao(0, 0.6, 1)).toBe(0.6);
    expect(forcaDaPosicao(1, 0.6, 1)).toBe(1);
    expect(forcaDaPosicao(0.5, 0.6, 1)).toBeCloseTo(0.8, 12);
    expect(forcaDaPosicao(-0.2, 0.6, 1)).toBe(0.6);
    expect(forcaDaPosicao(1.3, 0.6, 1.2)).toBe(1.2);
  });
});

describe('a faixa verde (guia, sem bônus)', () => {
  it('o centro é a força da CPU de nível 3 para o estilo, na faixa de 0 a 1', () => {
    for (const [tipo, ponto] of Object.entries(PONTO_DO_ESTILO)) expect(guiaDoBey(tipo).centro).toBeCloseTo(ponto, 12);
    expect(guiaDoBey('equilibrio').centro).toBe(forcaDaCpu('equilibrio', 3, 0, 1, 0.5));
    expect(guiaDoBey('tipo-que-nao-existe').centro).toBe(PONTO_DO_ESTILO.equilibrio); // outro valor vale equilíbrio
  });
  it('largura ±0,05, cortada nas pontas da barra', () => {
    const g = guiaDoBey('defesa');
    expect(g.ate - g.de).toBeCloseTo(2 * MEIA_LARGURA_GUIA, 12);
    expect(guiaDoBey('ataque').ate).toBe(1); // centro 1: a faixa fica em [0,95; 1]
    expect(guiaDoBey('ataque').de).toBeCloseTo(0.95, 12);
  });
  it('perfeito: dentro da faixa, bordas incluídas; fora não', () => {
    const g = guiaDoBey('equilibrio');
    expect(perfeito(g.centro, g)).toBe(true);
    expect(perfeito(g.de, g)).toBe(true);
    expect(perfeito(g.ate, g)).toBe(true);
    expect(perfeito(g.de - 0.001, g)).toBe(false);
    expect(perfeito(g.ate + 0.001, g)).toBe(false);
    expect(perfeito(1, guiaDoBey('ataque'))).toBe(true);
  });
});

describe('a força travada na rodada', () => {
  const rodada = (d: Dados, cpu: readonly [boolean, boolean]) => {
    const ctx = criarContexto(d), arcade = compilarArcade(d);
    return { ctx, arcade, r: novaRodada(ctx, A, B, 7, arcade, [], undefined, cpu, false) };
  };
  it('com a escolha igual ao slider, a fila e o hash são os de antes (a barra não muda nada além da força)', () => {
    const d = comTuning({ ...LIGADO, 'arcade.lancador.forcaJogador': 0.73 });
    const { ctx, arcade, r } = rodada(d, [false, true]), antes = JSON.stringify(r.mundo.fila);
    expect(travarForcas(r, ctx, arcade.lancador, [A, B], [false, true], [0.73, undefined])[0]).toBe(0.73);
    expect(JSON.stringify(r.mundo.fila)).toBe(antes);
  });
  it('a força travada é a que a rodada lança, e a da CPU fica como estava', () => {
    const d = comTuning(LIGADO);
    const { ctx, arcade, r } = rodada(d, [false, true]);
    const cpu = r.mundo.fila.find((c) => c.tipo === 'lancar' && c.corpo === 1);
    const [j, c] = travarForcas(r, ctx, arcade.lancador, [A, B], [false, true], [0.64, undefined]);
    expect(j).toBe(0.64);
    expect(r.mundo.fila.filter((x) => x.tipo === 'lancar')).toHaveLength(2); // sem comando duplicado
    expect(r.mundo.fila.find((x) => x.tipo === 'lancar' && x.corpo === 1)).toEqual(cpu);
    expect(c).toBeGreaterThanOrEqual(arcade.lancador!.min);
    const ref = rodada(comTuning({ ...LIGADO, 'arcade.lancador.forcaJogador': 0.64 }), [false, true]).r; // o mesmo que o slider em 0,64
    expect(r.mundo.fila).toEqual(ref.mundo.fila);
  });
  it('2 humanos: cada lado trava a sua', () => {
    const d = comTuning(LIGADO), { ctx, arcade, r } = rodada(d, [false, false]);
    expect(travarForcas(r, ctx, arcade.lancador, [A, B], [false, false], [0.7, 0.9])).toEqual([0.7, 0.9]);
    const [l0, l1] = r.mundo.fila.filter((x) => x.tipo === 'lancar');
    expect(l0!.params.omega / l1!.params.omega).toBeLessThan(1); // 0,7 contra 0,9 (a perturbação é ±8%)
  });
  it('depois do 1º tick não troca mais', () => {
    const d = comTuning(LIGADO), { ctx, arcade, r } = rodada(d, [false, true]);
    avancar(r, ctx);
    expect(() => travarForcas(r, ctx, arcade.lancador, [A, B], [false, true], [0.7, undefined])).toThrow();
  });
  it('o replay reproduz a rodada com a força travada', () => {
    const d = comTuning(LIGADO);
    const ctx = { ...criarContexto(d), mesa: null }, arcade = compilarArcade(d);
    const semDano = { ...arcade, regras: { ...arcade.regras, danoEscala: null, danoTeto: null, danoRampa: null } };
    const r = novaRodada(ctx, A, B, 5, semDano, [], undefined, [false, true], false);
    travarForcas(r, ctx, arcade.lancador, [A, B], [false, true], [0.68, undefined]);
    const ticks = 600;
    for (let i = 0; i < ticks; i++) avancar(r, ctx);
    const comandos = r.mundo.fila.filter((c) => c.tipo === 'lancar'); // o que a rodada ao vivo lançou
    const replay: Omit<Replay, 'hashes'> = { beys: [A, B], estadio: 'bb10', semente: 5, comandos, ticks, arcade: semDano, ...soleiraDoReplay('bb10', d) };
    expect(rodarReplay(replay, d).at(-1)!.hash).toBe(hashMundo(r.mundo));
  });
});
