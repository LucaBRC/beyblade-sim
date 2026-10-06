// claude---(j-golpes-padrao)
// Depois de um Salvar (disco) bem-sucedido, o padrão dos golpes (controles.*) passa a ser o salvo: sem recarregar a página, o golpe salvo deixa de
// ser "alterado" no Seu ajuste agora e no Salvar alterados. Se o Salvar falha, o golpe segue alterado. O Salvar no perfil não muda o padrão.
// A batalha é a de mentira do painel-b (F1 de verdade); "salvar ok" é marcar as pendentes como salvas, como o envio ao disco faz.
import { describe, expect, it } from 'vitest';
import { EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts';
import { mudancasDaJ } from '../../src/tools/painel-arcade/nova/seu-ajuste.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import { montar } from './painel-b-base.ts';

const investida = EM_TESTE.find((i) => i.id === 'investida')!;

/** liga a Investida na janela e pede o Salvar; `ok` marca as pendentes como salvas (o disco gravou) antes de a janela receber o `salvou` */
async function ligarESalvar(ok: boolean, comoPedido = true) {
  const t = montar();
  await t.enviar(t.janela.alternarEmTeste(investida));
  if (comoPedido) t.janela.aoPedirSalvar();
  await t.c.tratar(P.salvar());
  if (ok) for (const k of [...t.f1.pendentes().keys()]) t.f1.marcarSalvo(k);
  t.janela.aoSalvou(); // a janela recebe o `salvou`...
  await t.enviar([P.pedirEstado()]); // ...e depois o estado
  return t;
}

describe('padrão dos golpes depois do Salvar', () => {
  it('antes de salvar: o golpe ligado é mudança em relação ao disco', async () => {
    const t = montar();
    await t.enviar(t.janela.alternarEmTeste(investida));
    expect(t.janela.padroes[investida.chave]).toBe(0);
    expect(mudancasDaJ(t.janela).map((m) => m.chave)).toEqual([investida.chave]);
  });

  it('Salvar ok: o padrão passa a ser o salvo e o golpe sai do Seu ajuste e de "alterado"', async () => {
    const t = await ligarESalvar(true);
    expect(t.janela.valores[investida.chave]).toBe(1);
    expect(t.janela.padroes[investida.chave]).toBe(1);
    expect(t.janela.mudouDoPadrao(investida.chave)).toBe(false);
    expect(mudancasDaJ(t.janela)).toEqual([]);
  });

  it('depois de salvo, desligar o golpe é uma mudança nova (ligado → desligado)', async () => {
    const t = await ligarESalvar(true);
    await t.enviar(t.janela.alternarEmTeste(investida));
    expect(mudancasDaJ(t.janela)).toEqual([{ chave: investida.chave, nome: investida.nome, onde: 'Em teste', de: 'ligado', para: 'desligado' }]);
  });

  it('Salvar que falhou (o golpe segue pendente): o padrão não muda e o golpe segue alterado', async () => {
    const t = await ligarESalvar(false);
    expect(t.janela.padroes[investida.chave]).toBe(0);
    expect(mudancasDaJ(t.janela).map((m) => m.chave)).toEqual([investida.chave]);
  });

  it('o `salvou` sem a janela ter pedido o Salvar (o do perfil) não muda o padrão', async () => {
    const t = await ligarESalvar(true, false);
    expect(t.janela.padroes[investida.chave]).toBe(0);
    expect(mudancasDaJ(t.janela).map((m) => m.chave)).toEqual([investida.chave]);
  });

  it('a adoção vale uma vez: um estado depois, sem novo Salvar, não adota o que foi mexido a seguir', async () => {
    const t = await ligarESalvar(true);
    const folga = EM_TESTE.find((i) => i.id === 'folga')!;
    await t.enviar(t.janela.alternarEmTeste(folga));
    await t.enviar([P.pedirEstado()]); // um estado qualquer, sem Salvar
    expect(t.janela.padroes[folga.chave]).not.toBe(t.janela.valores[folga.chave]);
    expect(mudancasDaJ(t.janela).map((m) => m.chave)).toEqual([folga.chave]);
  });
});
