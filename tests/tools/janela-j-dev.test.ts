// claude---(janela-j)
// A aba Dev como dado: o catálogo inteiro do F1 (7 pastas) com busca e contagem, o roteamento de cada chave (a da J pelo canal da J, o resto pelo
// canal do F1), o ↺, o Descartar, o Salvar e o aviso de 8 s. O DOM da aba se confere no navegador (o repo não tem DOM no vitest).
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as A from '../../src/tools/ajustes/protocolo.ts';
import type { Mensagem } from '../../src/tools/painel-arcade/protocolo.ts';
import { DevAcoes } from '../../src/tools/painel-arcade/nova/dev-acoes.ts';
import { DevCanal } from '../../src/tools/painel-arcade/nova/dev-canal.ts';
import { contarDev, filtrarPastas, foraDaFaixaMedida, padraoSi, pastasDoDev, siDoCampo } from '../../src/tools/painel-arcade/nova/dev-modelo.ts';
import type { Controle } from '../../src/tools/painel-arcade/nova/dev-modelo.ts';
import { casa } from '../../src/tools/painel-arcade/nova/busca.ts';
import { canalFalso, catalogo, doArcade, msgEstado, novoEstado } from './janela-j-base.ts';

const pastas = pastasDoDev(catalogo);
const controles = pastas.flatMap((p) => p.grupos.flatMap((g) => g.controles));
const estadoF1 = (valores: Record<string, number>, pendentes: string[], replay = false): unknown => A.estado({ valores, pendentes, perfil: null, replay });

function montar() {
  const canal = canalFalso(), aoMudar = vi.fn(), dev = new DevCanal(canal, aoMudar), e = novoEstado(), enviadasJ: Mensagem[][] = [];
  const acoes = new DevAcoes(e, dev, (ms) => { enviadasJ.push(ms); }, controles);
  return { canal, aoMudar, dev, e, enviadasJ, acoes };
}
const meio = (c: Controle): number => (c.faixa!.min + c.faixa!.max) / 2;
/** um valor da tela (unidade humana) diferente do padrão do catálogo e dentro da faixa: o meio da faixa pode ser o próprio padrão */
const outro = (c: Controle): number => {
  const quarto = (c.faixa!.max - c.faixa!.min) / 4, acima = c.valorHumano + quarto;
  return acima <= c.faixa!.max ? acima : c.valorHumano - quarto;
};
const daJ = controles.find((c) => c.faixa && c.chave === 'arcade.giro.ar')!;
const doF1 = controles.find((c) => c.faixa && c.faixa.max > c.faixa.min && c.faixa.minSi >= 0 && !(c.chave in doArcade))!;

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

describe('DevAcoes: qual canal leva cada chave', () => {
  it('as chaves da J são as dos sliders da J; as outras são do F1', () => {
    const { acoes } = montar();
    expect(acoes.ehDaJ(daJ.chave)).toBe(true);
    expect(acoes.ehDaJ(doF1.chave)).toBe(false);
  });

  it('chave do F1: vai pelo canal do F1, com o valor em SI, e a tela já mostra', () => {
    const { acoes, canal, enviadasJ } = montar();
    acoes.mudar(doF1, outro(doF1));
    expect(canal.enviadas).toHaveLength(1);
    const m = canal.enviadas[0] as { tipo: string; valores: Record<string, number> };
    expect(m.tipo).toBe('mudar');
    expect(m.valores[doF1.chave]).toBeCloseTo(outro(doF1) / doF1.fator, 9);
    expect(acoes.valor(doF1)).toBeCloseTo(outro(doF1) / doF1.fator, 9);
    expect(acoes.alterado(doF1)).toBe(false); // alterado é o que a batalha devolve em `pendentes`, não o que a tela pôs
    expect(enviadasJ).toEqual([]);
  });

  it('chave da J: vai pelo canal da J (preset), com pedir-estado, e o canal do F1 não ouve', () => {
    const { acoes, canal, enviadasJ } = montar();
    const novo = doArcade[daJ.chave]! + 0.1;
    acoes.mudar(daJ, novo * daJ.fator);
    expect(canal.enviadas).toEqual([]);
    expect(enviadasJ).toHaveLength(1);
    expect(enviadasJ[0]).toContainEqual({ tipo: 'mudar', chave: daJ.chave, valor: expect.closeTo(novo, 9) });
    expect(enviadasJ[0]!.at(-1)).toEqual({ tipo: 'pedir-estado' });
    expect(acoes.alterado(daJ)).toBe(true);
  });

  it('só leitura e chave desligada no preset: nada sai', () => {
    const { acoes, canal, enviadasJ, e } = montar();
    acoes.mudar(controles.find((c) => !c.faixa)!, 1);
    e.receber(msgEstado({ desligados: [daJ.chave] }));
    expect(acoes.desligada(daJ.chave)).toBe(true);
    acoes.mudar(daJ, 99);
    expect(canal.enviadas).toEqual([]);
    expect(enviadasJ).toEqual([]);
  });

  it('o padrão: o do preset para a chave da J, o do catálogo para o resto; sem mexer, nada está alterado', () => {
    const { acoes } = montar();
    expect(acoes.padrao(daJ)).toBe(doArcade[daJ.chave]);
    expect(acoes.padrao(doF1)).toBeCloseTo(padraoSi(doF1), 12);
    expect(acoes.valor(doF1)).toBeCloseTo(padraoSi(doF1), 12);
    expect(acoes.alterado(doF1)).toBe(false);
    expect(acoes.alterado(daJ)).toBe(false);
  });

  it('↺ de uma chave: a do F1 volta ao catálogo pelo canal do F1; a da J volta ao padrão do preset pelo da J', () => {
    const { acoes, canal, enviadasJ } = montar();
    acoes.voltar(doF1.chave);
    expect(canal.enviadas).toEqual([A.mudar({ [doF1.chave]: padraoSi(doF1) })]);
    acoes.voltar(daJ.chave);
    expect(enviadasJ[0]).toContainEqual({ tipo: 'mudar', chave: daJ.chave, valor: doArcade[daJ.chave] });
    acoes.voltar('chave.que.nao.existe');
    expect(canal.enviadas).toHaveLength(1);
    expect(enviadasJ).toHaveLength(1);
  });

  it('"Seu ajuste agora" (as do F1): só as pendentes que não são chaves da J, com o de → para', () => {
    const { acoes, canal } = montar();
    acoes.mudar(doF1, outro(doF1));
    expect(acoes.mudancas()).toEqual([]); // pendente é o que a batalha diz: antes da resposta, nada
    canal.responder(estadoF1({ [doF1.chave]: outro(doF1) / doF1.fator, [daJ.chave]: 5 }, [doF1.chave, daJ.chave]));
    const ms = acoes.mudancas();
    expect(ms).toHaveLength(1); // a da J sai pelo EstadoJanela, não por aqui
    expect(ms[0]).toMatchObject({ chave: doF1.chave, nome: doF1.rotulo, onde: 'Dev' });
    expect(ms[0]!.de).not.toBe(ms[0]!.para);
  });

  it('Descartar: o F1 volta ao catálogo (um canal.mudar só), a J ao padrão do preset', () => {
    const { acoes, canal, enviadasJ } = montar();
    acoes.mudar(doF1, outro(doF1));
    acoes.mudar(daJ, (doArcade[daJ.chave]! + 0.1) * daJ.fator);
    canal.responder(estadoF1({ [doF1.chave]: outro(doF1) / doF1.fator }, [doF1.chave, daJ.chave]));
    canal.enviadas.length = 0; enviadasJ.length = 0;
    acoes.descartarTudo();
    expect(canal.enviadas).toEqual([A.mudar({ [doF1.chave]: padraoSi(doF1) })]);
    expect(enviadasJ).toHaveLength(1);
    expect(enviadasJ[0]).toContainEqual({ tipo: 'mudar', chave: daJ.chave, valor: doArcade[daJ.chave] });
  });

  it('Descartar sem nada alterado não posta nada', () => {
    const { acoes, canal, enviadasJ } = montar();
    acoes.descartarTudo();
    expect(canal.enviadas).toEqual([]);
    expect(enviadasJ).toEqual([]);
  });

  it('Salvar alterados: leva ao Salvar do F1 as chaves pendentes', () => {
    const { acoes, canal } = montar();
    canal.responder(estadoF1({}, ['a', 'b']));
    canal.enviadas.length = 0;
    acoes.salvarAlterados();
    expect(canal.enviadas).toEqual([A.salvar(['a', 'b'])]);
  });
});
