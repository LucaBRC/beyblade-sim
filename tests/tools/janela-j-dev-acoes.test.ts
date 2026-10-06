// claude---(janela-j)
// A aba Dev como dado, parte 2: as ações (`DevAcoes`): qual canal leva cada chave (a da J pelo canal da J, o resto pelo do F1), o ↺, o Descartar e o
// Salvar alterados. O Salvar que também leva os golpes está em janela-j-dev-salvar.test.ts. O catálogo e o `DevCanal` estão em janela-j-dev.test.ts.
import { describe, expect, it } from 'vitest';
import * as A from '../../src/tools/ajustes/protocolo.ts';
import { padraoSi } from '../../src/tools/painel-arcade/nova/dev-modelo.ts';
import { doArcade, msgEstado } from './janela-j-base.ts';
import { controles, daJ, doF1, estadoF1, montar, outro } from './janela-j-dev-base.ts';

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
