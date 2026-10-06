// claude---(janela-j)
// As intenções da J nova (Mais ring-out, Lutas mais longas...): cada chave existe no catálogo, Menos e Mais ficam dentro da faixa de data/arcade.ts,
// Hoje é o padrão do preset, o estado do cartão (hoje / menos / mais / parcial / travado) e os 2 passos quando Menos = Hoje (D6).
import { describe, it, expect } from 'vitest';
import {
  INTENCOES, chavesDe, estadoDaIntencao, menosIgualHoje, passosDe, valoresDoPasso,
} from '../../src/tools/painel-arcade/nova/intencoes.ts';
import type { Intencao } from '../../src/tools/painel-arcade/nova/intencoes.ts';
import { botoes, doArcade, slider } from './janela-j-base.ts';

const porId = (id: string): Intencao => INTENCOES.find((i) => i.id === id)!;
const nenhum = new Set<string>();

describe('intenções: o que cada cartão mexe', () => {
  it('as três aprovadas estão e os ids são únicos', () => {
    const ids = INTENCOES.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ['ringout', 'longas', 'ataque']) expect(ids).toContain(id);
    expect(porId('ringout').nome).toBe('Mais ring-out');
    expect(porId('longas').nome).toBe('Lutas mais longas');
    expect(porId('ataque').nome).toBe('Ataque mais forte');
  });

  it('toda chave de toda intenção é um slider da J (senão o cartão não mexeria em nada)', () => {
    const chaves = new Set(botoes.map((s) => s.chave));
    for (const i of INTENCOES) for (const c of chavesDe(i)) expect(chaves.has(c), `${i.id}: ${c}`).toBe(true);
  });

  it('Menos e Mais ficam dentro da faixa medida (data/arcade.ts) de cada chave', () => {
    for (const i of INTENCOES) {
      for (const [passo, alvo] of [['menos', i.menos], ['mais', i.mais]] as const) {
        for (const [c, v] of Object.entries(alvo)) {
          const s = slider(c);
          expect(v, `${i.id}.${passo}.${c}`).toBeGreaterThanOrEqual(s.minSi - 1e-9);
          expect(v, `${i.id}.${passo}.${c}`).toBeLessThanOrEqual(s.maxSi + 1e-9);
        }
      }
    }
  });

  it('Mais e Menos mexem em alguma chave de verdade (diferem do padrão do Arcade)', () => {
    for (const i of INTENCOES) {
      const difere = (alvo: Readonly<Record<string, number>>): boolean => Object.entries(alvo).some(([c, v]) => Math.abs(v - doArcade[c]!) > 1e-9);
      expect(difere(i.mais), `${i.id}: Mais`).toBe(true);
    }
  });

  it('Hoje é o padrão do preset, chave por chave', () => {
    for (const i of INTENCOES) {
      const hoje = valoresDoPasso(i, 'hoje', doArcade);
      expect(Object.keys(hoje).sort()).toEqual(chavesDe(i).sort());
      for (const [c, v] of Object.entries(hoje)) expect(v).toBe(doArcade[c]);
    }
  });

  it('Hoje de uma chave que o preset não tem simplesmente não manda nada', () => {
    expect(valoresDoPasso(porId('ima'), 'hoje', {})).toEqual({});
  });

  it('o efeito é um texto sem NaN, nos três passos; o de estimativa vem marcado', () => {
    for (const i of INTENCOES) {
      for (const passo of ['menos', 'hoje', 'mais'] as const) {
        const t = i.efeito({ ...doArcade, ...valoresDoPasso(i, passo, doArcade) });
        expect(t, `${i.id}/${passo}`).not.toMatch(/NaN|undefined|Infinity/);
        expect(t.length).toBeGreaterThan(3);
      }
    }
    expect(porId('ringout').estimativa).toBe(true);
    expect(porId('longas').estimativa).toBe(true);
    expect(porId('firme').estimativa).toBe(true);
    expect(porId('ataque').estimativa).toBeUndefined();
  });

  it('as contas do efeito andam no sentido do nome: mais força, mais ring-out; mais HP e menos ar, lutas mais longas', () => {
    const t = (id: string, passo: 'menos' | 'mais'): string => porId(id).efeito({ ...doArcade, ...valoresDoPasso(porId(id), passo, doArcade) });
    const n = (s: string): number => Number(/(\d+)/.exec(s)![1]);
    expect(n(t('ringout', 'mais'))).toBeGreaterThan(n(t('ringout', 'menos')));
    expect(n(t('longas', 'mais'))).toBeGreaterThan(n(t('longas', 'menos')));
  });

  it('Mais ring-out inclui o coice base do choque: Menos = 1 (desligado, como hoje), Mais acima de 1 e dentro da faixa medida', () => {
    const COICE = 'arcade.atributos.coiceBase', i = porId('ringout'), s = slider(COICE);
    expect(chavesDe(i)).toContain(COICE);
    expect(i.menos[COICE]).toBe(1);
    expect(i.mais[COICE]).toBeGreaterThan(1);
    expect(i.mais[COICE]).toBeLessThanOrEqual(s.maxSi);
    expect(doArcade[COICE]).toBe(1); // Hoje: desligado, igual ao Menos
  });
});

describe('estado do cartão', () => {
  it('sem mexer em nada, todo cartão está em Hoje', () => {
    for (const i of INTENCOES) expect(estadoDaIntencao(i, doArcade, doArcade, nenhum), i.id).toBe('hoje');
  });

  it('com os valores do Mais, o cartão está em Mais; com os do Menos, em Menos (ou em Hoje quando Menos = Hoje)', () => {
    for (const i of INTENCOES) {
      expect(estadoDaIntencao(i, { ...doArcade, ...i.mais }, doArcade, nenhum), `${i.id} mais`).toBe('mais');
      const esperado = menosIgualHoje(i, doArcade) ? 'hoje' : 'menos';
      expect(estadoDaIntencao(i, { ...doArcade, ...i.menos }, doArcade, nenhum), `${i.id} menos`).toBe(esperado);
    }
  });

  it('mexer num número do cartão depois dele deixa "parcial"', () => {
    const i = porId('ataque');
    const v = { ...doArcade, ...i.mais, 'arcade.dano.tetoDano': 0.19 };
    expect(estadoDaIntencao(i, v, doArcade, nenhum)).toBe('parcial');
  });

  it('chave que o preset não tem (desligada) não conta; todas desligadas = travado', () => {
    const i = porId('ataque');
    const v = { ...doArcade, 'arcade.dano.escalaDano': i.mais['arcade.dano.escalaDano']! };
    expect(estadoDaIntencao(i, v, doArcade, new Set(['arcade.dano.tetoDano']))).toBe('mais');
    expect(estadoDaIntencao(i, doArcade, doArcade, new Set(chavesDe(i)))).toBe('travado');
  });
});

describe('D6: quando Menos = Hoje, o cartão mostra só Hoje e Mais', () => {
  const sintetica: Intencao = {
    id: 'x', nome: 'X', frase: 'x', menos: { a: 0 }, mais: { a: 1 }, efeito: () => '',
  };

  it('padrão igual ao Menos: 2 passos; padrão diferente: 3', () => {
    expect(menosIgualHoje(sintetica, { a: 0 })).toBe(true);
    expect(passosDe(sintetica, { a: 0 })).toEqual(['hoje', 'mais']);
    expect(menosIgualHoje(sintetica, { a: 0.5 })).toBe(false);
    expect(passosDe(sintetica, { a: 0.5 })).toEqual(['menos', 'hoje', 'mais']);
  });

  it('uma chave que só o Mais mexe usa o padrão dela no Menos (não quebra a igualdade)', () => {
    const i: Intencao = { ...sintetica, menos: { a: 0 }, mais: { a: 1, b: 6 } };
    expect(menosIgualHoje(i, { a: 0, b: 3 })).toBe(true);
  });

  it('nos dados reais, o cartão só de itens em teste (parelho, ímã) tem 2 passos quando o padrão deles é 0', () => {
    for (const id of ['parelho', 'ima']) {
      const i = porId(id);
      const zerados = Object.keys(i.menos).every((c) => doArcade[c] === 0);
      expect(passosDe(i, doArcade).length, id).toBe(zerados ? 2 : 3);
    }
  });

  it('com 2 passos, o estado nunca é "menos" (Hoje ganha) e o Menos some do cartão', () => {
    expect(estadoDaIntencao(sintetica, { a: 0 }, { a: 0 }, nenhum)).toBe('hoje');
    expect(passosDe(sintetica, { a: 0 })).not.toContain('menos');
  });
});
