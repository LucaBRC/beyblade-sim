// claude---(controles-manuais) os golpes manuais no sim (arcade-golpes.ts): janela por corpo, multiplicadores, coice, devolução e o hash
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../src/content/atributos-rodada.ts';
import { enfileirar } from '../../src/sim/mundo.ts';
import { criarMundoDeJogo } from '../../src/regras/mundo.ts'; // claude---(a2-ganchos)
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { numerosGolpes, novoEstadoGolpes, fatoresDe, NEUTRO } from '../../src/regras/arcade-golpes.ts';
import { cena, golpe } from './arcade-golpes-cena.ts';

// claude---(testes-padroes) padrão do dono 04-10-2026: o Atributos v3 (notas 0–10) é o padrão; este arquivo confere a escala antiga de 0–2, então fixa o modelo
// 0
const padrao = await carregarDadosNode();
const dados: typeof padrao = { ...padrao, tuning: { ...padrao.tuning, 'arcade.atributos.modelo': 0 } };
const P = 'storm-pegasus-105rf', L = 'flame-libra-t125es';
const base = compilarArcade(dados);
// sem rampa nem teto: o 1º choque já tira o giro extra (com a rampa de 1,25 s, a 1ª sequência de choque não tira nada)
const arcade = (() => { const a = arcadeDaRodada(dados, base, [P, L]); return { ...a, regras: { ...a.regras, danoRampa: null, danoTeto: null } }; })();
const sem = cena(dados, P, L, arcade);

describe('golpes: contrato', () => {
  it('só vale no modo Arcade e recusa número ruim', () => {
    const m = criarMundoDeJogo({ chao: criarChaoPlano(), beys: [compilarBey(P, dados)], semente: 1 });
    expect(() => enfileirar(m, golpe(0, 'bloqueio'))).toThrow('modo Arcade');
    const a = criarMundoDeJogo({ chao: criarChaoPlano(), beys: [compilarBey(P, dados)], semente: 1, arcade: arcade.regras });
    expect(() => enfileirar(a, golpe(0, 'bloqueio', { duracao: 0 }))).toThrow('duracao');
    expect(() => enfileirar(a, golpe(0, 'bloqueio', { defesa: 0 }))).toThrow('defesa');
    expect(() => enfileirar(a, golpe(0, 'investida', { devolve: -1 }))).toThrow('devolve');
    expect(() => enfileirar(a, golpe(0, 'bloqueio'))).not.toThrow();
  });
  it('sem golpe o estado não entra no hash; com golpe, entra', () => {
    expect(numerosGolpes(novoEstadoGolpes(2))).toEqual([]);
    expect(cena(dados, P, L, arcade, [golpe(0, 'investida')]).hash).not.toBe(sem.hash);
  });
  it('sem janela, tudo neutro', () => expect(fatoresDe(novoEstadoGolpes(2), 0, 5)).toBe(NEUTRO));
  it('o mesmo comando dá o mesmo hash em duas execuções', () => {
    const cs = [golpe(1, 'bloqueio', { defesa: 2.4, coice: 0.35, devolve: 1.35, perfeitoTicks: 600, perfeitoMult: 2.2 })];
    expect(cena(dados, P, L, arcade, cs).hash).toBe(cena(dados, P, L, arcade, cs).hash);
  });
});

describe('golpes: o dano do choque (ATK × DEF por corpo)', () => {
  it('a Investida (ataque ×1,45, defesa ×0,8) tira mais giro do alvo e leva mais', () => {
    const c = cena(dados, P, L, arcade, [golpe(0, 'investida', { ataque: 1.45, defesa: 0.8 })]);
    expect(c.alvo / sem.alvo).toBeGreaterThan(1.1); // medido 1,19: a perda física da batida (giroPancada) fica e só o extra leva ×1,45
    expect(c.atacante).toBeGreaterThan(sem.atacante);
  });
  it('o Bloqueio (defesa ×2,4): o alvo perde bem menos giro', () => {
    const c = cena(dados, P, L, arcade, [golpe(1, 'bloqueio', { ataque: 0.35, defesa: 2.4 })]);
    expect(c.alvo).toBeLessThan(sem.alvo * 0.6);
  });
  it('o Bloqueio devolve dano ao agressor, e mais no bloqueio perfeito (começo da janela)', () => {
    const b = { ataque: 0.35, defesa: 2.4 };
    const semDevolver = cena(dados, P, L, arcade, [golpe(1, 'bloqueio', { ...b, devolve: 0 })]);
    const comum = cena(dados, P, L, arcade, [golpe(1, 'bloqueio', { ...b, devolve: 1.35, perfeitoTicks: 0 })]);
    const perfeito = cena(dados, P, L, arcade, [golpe(1, 'bloqueio', { ...b, devolve: 1.35, perfeitoTicks: 4000, perfeitoMult: 2.2 })]);
    expect(comum.atacante).toBeGreaterThan(semDevolver.atacante * 1.2);
    expect(perfeito.atacante).toBeGreaterThan(comum.atacante * 1.2);
  });
  it('o Desvio (defesa ×2,0, ataque ×0,4): o alvo perde menos e tira menos', () => {
    const c = cena(dados, P, L, arcade, [golpe(1, 'desvio', { ataque: 0.4, defesa: 2.0 })]);
    expect(c.alvo).toBeLessThan(sem.alvo);
    expect(c.atacante).toBeLessThan(sem.atacante);
  });
});

describe('golpes: coice e janela', () => {
  it('o coice ×0,35 planta o bloqueador: o Δv dele no choque cai', () => {
    const c = cena(dados, P, L, arcade, [golpe(1, 'bloqueio', { coice: 0.35 })]);
    expect(Math.abs(c.vxAlvo)).toBeLessThan(Math.abs(sem.vxAlvo) * 0.5);
    expect(Math.abs(c.vxAlvo)).toBeGreaterThan(0);
  });
  it('a Investida acaba quando a 1ª sequência de choque acaba (ateContato); o Bloqueio dura a janela toda', () => {
    expect(cena(dados, P, L, arcade, [golpe(0, 'investida', { ateContato: true })]).janelaFechou).toBe(true);
    expect(cena(dados, P, L, arcade, [golpe(1, 'bloqueio')]).janelaFechou).toBe(false);
  });
  it('a janela vence com o tempo (duracao em ticks): nada muda depois dela', () => {
    const c = cena(dados, P, L, arcade, [golpe(1, 'bloqueio', { duracao: 5, coice: 0.35, defesa: 2.4 })]);
    expect(c.alvo).toBeCloseTo(sem.alvo, 9);
    expect(c.vxAlvo).toBeCloseTo(sem.vxAlvo, 12);
  });
});
