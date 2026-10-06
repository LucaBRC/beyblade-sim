// claude---(janela-j)
// A aba Dev como dado, parte 1: o catálogo inteiro do F1 (7 pastas) com busca e contagem, o campo livre e o `DevCanal` (o canal do F1 e o aviso de
// 8 s). As ações (qual canal leva cada chave, ↺, Descartar, Salvar) estão em janela-j-dev-acoes.test.ts. O DOM da aba se confere no navegador.
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as A from '../../src/tools/ajustes/protocolo.ts';
import { DevCanal } from '../../src/tools/painel-arcade/nova/dev-canal.ts';
import { contarDev, filtrarPastas, foraDaFaixaMedida, padraoSi, siDoCampo } from '../../src/tools/painel-arcade/nova/dev-modelo.ts';
import { casa } from '../../src/tools/painel-arcade/nova/busca.ts';
import { catalogo } from './janela-j-base.ts';
import { controles, doF1, estadoF1, meio, montar, pastas } from './janela-j-dev-base.ts';

afterEach(() => { vi.useRealTimers(); });

describe('dev-modelo: as pastas do F1', () => {
  it('as 7 pastas do F1, na ordem', () => {
    expect(pastas.map((p) => p.titulo)).toEqual(['Beys e peças', 'Materiais', 'Estádio', 'Física', 'Regras', 'VFX', 'Arcade']);
  });

  it('a contagem fecha: ajustáveis + só leitura = total, e é o catálogo do F1', () => {
    const n = contarDev(pastas);
    expect(n.ajustaveis + n.somenteLeitura).toBe(n.total);
    expect(n.total).toBeLessThanOrEqual(catalogo.length);
    expect(n.total).toBeGreaterThan(700);
    expect(n.somenteLeitura).toBeGreaterThan(0);
  });

  it('busca vazia: tudo; sem acerto: nada; a entrada não é mexida', () => {
    const antes = contarDev(pastas).total;
    expect(contarDev(filtrarPastas(pastas, '')).total).toBe(antes);
    expect(contarDev(filtrarPastas(pastas, '   ')).total).toBe(antes);
    expect(filtrarPastas(pastas, 'zzzzzzzzzz')).toEqual([]);
    filtrarPastas(pastas, 'giro');
    expect(contarDev(pastas).total).toBe(antes);
  });

  it('a busca olha a chave, o rótulo e o grupo; só ficam controles que casam e pasta ou grupo vazio some', () => {
    const achados = filtrarPastas(pastas, 'giro ar');
    expect(achados.length).toBeGreaterThan(0);
    for (const p of achados) {
      expect(p.grupos.length).toBeGreaterThan(0);
      for (const g of p.grupos) {
        expect(g.controles.length).toBeGreaterThan(0);
        for (const c of g.controles) expect(casa('giro ar', `${c.chave} ${c.rotulo} ${g.nome}`.replace(/\./g, ' '))).toBe(true);
      }
    }
    expect(filtrarPastas(pastas, 'LANCADORRPM').flatMap((p) => p.grupos.flatMap((g) => g.controles)).map((c) => c.chave)).toContain('fisica.lancadorRpm');
  });

  it('campo livre: no meio da faixa vale humano ÷ fator; na ponta vira a ponta exata; só leitura = undefined', () => {
    const c = doF1;
    expect(siDoCampo(c, meio(c))).toBeCloseTo(meio(c) / c.fator, 9);
    expect(siDoCampo(c, c.faixa!.min)).toBe(c.faixa!.minSi);
    expect(siDoCampo(c, c.faixa!.max)).toBe(c.faixa!.maxSi);
    expect(siDoCampo(controles.find((x) => !x.faixa)!, 1)).toBeUndefined();
  });

  it('fora da faixa medida só avisa (nada trava); o padrão é o valor do catálogo', () => {
    const c = doF1, f = c.faixa!;
    expect(foraDaFaixaMedida(c, (f.minSi + f.maxSi) / 2)).toBe(false);
    expect(foraDaFaixaMedida(c, f.maxSi + (f.maxSi - f.minSi))).toBe(true);
    expect(foraDaFaixaMedida(controles.find((x) => !x.faixa)!, 5)).toBe(false);
    for (const x of controles) expect(padraoSi(x) * x.fator).toBeCloseTo(x.valorHumano, 6);
  });
});

describe('DevCanal: o canal do F1', () => {
  it('o estado da batalha traz valores e pendentes; replay e conexão vêm junto', () => {
    const { canal, dev, aoMudar } = montar();
    expect(dev.conectada).toBe(false);
    canal.responder(estadoF1({ a: 1 }, ['a'], true));
    canal.responder(estadoF1({ b: 2 }, ['b']));
    expect(dev.conectada).toBe(true);
    expect(dev.valores).toEqual({ a: 1, b: 2 }); // os valores se juntam
    expect([...dev.pendentes]).toEqual(['b']); // as pendentes são as de agora
    expect(dev.replay).toBe(false);
    expect(aoMudar).toHaveBeenCalledTimes(2);
  });

  it('mensagem que não é do protocolo é ignorada, sem redesenhar', () => {
    const { canal, aoMudar, dev } = montar();
    canal.responder({ tipo: 'lixo' });
    canal.responder(null);
    canal.responder(A.pedirEstado());
    expect(aoMudar).not.toHaveBeenCalled();
    expect(dev.conectada).toBe(false);
  });

  it('pedir, mudar e mudarVarios postam a mensagem do F1 e já põem o valor na tela', () => {
    const { canal, dev, aoMudar } = montar();
    dev.pedir();
    dev.mudar('k', 3);
    dev.mudarVarios({ x: 1, y: 2 });
    expect(canal.enviadas).toEqual([A.pedirEstado(), A.mudar({ k: 3 }), A.mudar({ x: 1, y: 2 })]);
    expect(dev.valores).toEqual({ k: 3, x: 1, y: 2 });
    expect(aoMudar).toHaveBeenCalledTimes(2);
  });

  it('salvar: posta as chaves e mostra a resposta da batalha', () => {
    const { canal, dev } = montar();
    dev.salvar(['a', 'b']);
    expect(canal.enviadas).toEqual([A.salvar(['a', 'b'])]);
    expect(dev.mensagem).toBe('salvando…');
    canal.responder(A.salvou('salvo a e b'));
    expect(dev.mensagem).toBe('salvo a e b');
  });

  it('batalha fechada: 8 s depois a aba avisa; se ela respondeu, o aviso não vem', () => {
    vi.useFakeTimers();
    const { canal, dev, aoMudar } = montar();
    dev.salvar(['a']);
    vi.advanceTimersByTime(7999);
    expect(dev.mensagem).toBe('salvando…');
    vi.advanceTimersByTime(1);
    expect(dev.mensagem).toMatch(/não respondeu em 8 s/);
    expect(aoMudar).toHaveBeenCalled();
    dev.salvar(['a']);
    canal.responder(A.salvou('salvo a'));
    vi.advanceTimersByTime(20000);
    expect(dev.mensagem).toBe('salvo a');
  });
});
