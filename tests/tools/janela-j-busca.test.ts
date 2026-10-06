// claude---(janela-j)
// A busca única da J nova: sem acento nem maiúscula, "ring out" = "ring-out", todas as palavras em qualquer ordem, destaque do trecho achado,
// as intenções que casam e os sinônimos (chaves que existem no catálogo).
import { describe, it, expect } from 'vitest';
import { SINONIMOS, casa, destacar, intencoesQueCasam, normalizar, textoDaIntencao } from '../../src/tools/painel-arcade/nova/busca.ts';
import { INTENCOES } from '../../src/tools/painel-arcade/nova/intencoes.ts';
import { botoes } from './janela-j-base.ts';

describe('normalizar e casa', () => {
  it('minúsculas, sem acento, "ring out" vira "ring-out", espaços juntos', () => {
    expect(normalizar('  Ímã   do CENTRO ')).toBe('ima do centro');
    expect(normalizar('Ring OUT')).toBe('ring-out');
    expect(normalizar('Duração')).toBe('duracao');
  });

  it('busca vazia casa tudo; todas as palavras precisam estar, em qualquer ordem', () => {
    expect(casa('', 'qualquer coisa')).toBe(true);
    expect(casa('   ', 'qualquer coisa')).toBe(true);
    expect(casa('lutas longas', 'Lutas mais longas')).toBe(true);
    expect(casa('longas lutas', 'Lutas mais longas')).toBe(true);
    expect(casa('lutas curtas', 'Lutas mais longas')).toBe(false);
    expect(casa('xyz', 'abc')).toBe(false);
  });

  it('"ring out" acha "ring-out" e vice-versa; acento não atrapalha', () => {
    expect(casa('ring out', 'Mais ring-out')).toBe(true);
    expect(casa('ring-out', 'Mais ring out')).toBe(true);
    expect(casa('ima', 'Ímã do centro')).toBe(true);
    expect(casa('ÍMÃ', 'ima do centro')).toBe(true);
  });
});

describe('destacar', () => {
  it('marca só o trecho achado, sem perder nem repetir texto', () => {
    const t = destacar('Mais ring-out', 'ring');
    expect(t).toEqual([{ texto: 'Mais ', achado: false }, { texto: 'ring', achado: true }, { texto: '-out', achado: false }]);
    expect(t.map((x) => x.texto).join('')).toBe('Mais ring-out');
  });

  it('acha com acento e sem maiúscula, e "ring out" marca o "ring-out" inteiro', () => {
    expect(destacar('Ímã do centro', 'ima')).toEqual([{ texto: 'Ímã', achado: true }, { texto: ' do centro', achado: false }]);
    expect(destacar('Mais ring-out', 'ring out')).toEqual([{ texto: 'Mais ', achado: false }, { texto: 'ring-out', achado: true }]);
  });

  it('busca vazia ou sem acerto: um trecho só, sem marca', () => {
    expect(destacar('abc', '')).toEqual([{ texto: 'abc', achado: false }]);
    expect(destacar('abc', 'zzz')).toEqual([{ texto: 'abc', achado: false }]);
    expect(destacar('', 'a')).toEqual([]);
  });

  it('várias palavras e várias ocorrências', () => {
    const t = destacar('giro e giro', 'giro');
    expect(t.filter((x) => x.achado).length).toBe(2);
    expect(t.map((x) => x.texto).join('')).toBe('giro e giro');
  });
});

describe('intenções na busca', () => {
  it('busca vazia: todas; o nome, a frase e os sinônimos contam', () => {
    expect(intencoesQueCasam('')).toHaveLength(INTENCOES.length);
    expect(intencoesQueCasam('ring-out').map((i) => i.id)).toEqual(expect.arrayContaining(['ringout', 'ima']));
    expect(intencoesQueCasam('ring out').map((i) => i.id)).toEqual(intencoesQueCasam('ring-out').map((i) => i.id));
    expect(intencoesQueCasam('tremor').map((i) => i.id)).toEqual(['firme']);
    expect(intencoesQueCasam('zzzz')).toEqual([]);
  });

  it('o texto da busca de uma intenção tem nome, frase e tags', () => {
    const i = INTENCOES.find((x) => x.id === 'ima')!;
    const t = textoDaIntencao(i);
    expect(t).toContain(i.nome);
    expect(t).toContain(i.frase);
    expect(t).toContain('parede');
  });
});

describe('sinônimos', () => {
  it('toda chave com sinônimo existe como slider da J', () => {
    const chaves = new Set(botoes.map((s) => s.chave));
    for (const k of Object.keys(SINONIMOS)) expect(chaves.has(k), k).toBe(true);
  });
});
