// claude---(balanceamento-diag) o handicap de massa no dano do Arcade (toggle arcade.status.handicapMassa): desligado é o jogo de hoje, ligado dá menos dano ao
// leve
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../src/content/atributos-rodada.ts';
import { numerosArcade, regrasArcade } from '../../src/regras/arcade.ts';
import { fatorMassa } from '../../src/regras/arcade-handicap.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { choqueControlado } from './arcade-dano-cena.ts';

const dados = await carregarDadosNode();
const PESADO = 'blitz-striker-100rsf', LEVE = 'grand-cetus-wd145rs'; // 49,8 g e 37,2 g
const comBeta = (b: number) => compilarArcade({ ...dados, tuning: { ...dados.tuning, 'arcade.status.handicapMassa': b } });
const corpo = (id: string) => criarCorpo(compilarBey(id, dados));

describe('handicap de massa: desligado é o jogo de hoje', () => {
  it('o padrão é 0; 0 não entra no objeto das regras nem no hash', () => {
    expect(dados.tuning['arcade.status.handicapMassa']).toBe(0);
    expect('handicapMassa' in compilarArcade(dados).regras).toBe(false);
    expect(comBeta(2).regras.handicapMassa).toBe(2);
    const corpos = [{ atk: 1.5, def: 0.7, sta: 1.2 }];
    expect(numerosArcade(regrasArcade({ corpos, handicapMassa: 0 }))).toEqual(numerosArcade(regrasArcade({ corpos })));
    expect(numerosArcade(regrasArcade({ corpos, handicapMassa: 2 }))).toEqual([...numerosArcade(regrasArcade({ corpos })), -11, 2]);
  });
  it('β fora de [0, 4] é recusado', () => {
    expect(() => regrasArcade({ handicapMassa: -1 })).toThrow('handicapMassa');
    expect(() => regrasArcade({ handicapMassa: 5 })).toThrow('handicapMassa');
  });
  it('β = 0 e as regras sem o campo dão o mesmo choque, bit a bit', () => {
    const a = arcadeDaRodada(dados, compilarArcade(dados), [PESADO, LEVE]);
    const b = arcadeDaRodada(dados, { ...a, regras: { ...a.regras, handicapMassa: 0 } }, [PESADO, LEVE]);
    expect(choqueControlado(dados, PESADO, LEVE, b)).toEqual(choqueControlado(dados, PESADO, LEVE, a));
  });
});

describe('handicap de massa: o fator', () => {
  const r = regrasArcade({ handicapMassa: 2 }), p = corpo(PESADO), l = corpo(LEVE);
  it('massas iguais: 1; os dois lados somam 2; o leve toma menos, o pesado mais', () => {
    expect(fatorMassa(r, p, p)).toBe(1);
    expect(fatorMassa(r, p, l) + fatorMassa(r, l, p)).toBeCloseTo(2, 12);
    expect(fatorMassa(r, l, p)).toBeLessThan(1);
    expect(fatorMassa(r, p, l)).toBeGreaterThan(1);
    expect(fatorMassa(regrasArcade({}), l, p)).toBe(1);
  });
  it('preso em [0,4; 1,6]', () => {
    const f = fatorMassa(regrasArcade({ handicapMassa: 4 }), l, p);
    expect(f).toBeGreaterThanOrEqual(0.4);
    expect(fatorMassa(regrasArcade({ handicapMassa: 4 }), p, l)).toBeLessThanOrEqual(1.6);
  });
});

describe('handicap de massa: no choque', () => {
  it('com β > 0 o leve (alvo) perde menos giro e o pesado (atacante) perde mais, em relação a β = 0', () => {
    // sem rampa nem teto: o dano do 1º choque inteiro (a rampa zera o dano no instante do 1º contato)
    const rodada = (b: number) => {
      const a = arcadeDaRodada(dados, comBeta(b), [PESADO, LEVE]); return { ...a, regras: { ...a.regras, danoRampa: null, danoTeto: null } };
    };
    const sem = choqueControlado(dados, PESADO, LEVE, rodada(0)), com = choqueControlado(dados, PESADO, LEVE, rodada(3));
    expect(com.alvo).toBeLessThan(sem.alvo);
    expect(com.atacante).toBeGreaterThan(sem.atacante);
  });
});
