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

/** `ligarESalvar`, mas o dono mexe em outro golpe depois do pedido e antes de o `salvou` chegar (o POST ao disco ainda está em voo) */
async function ligarSalvarEMexer(outroGolpe: string) {
  const t = montar();
  await t.enviar(t.janela.alternarEmTeste(investida));
  t.janela.aoPedirSalvar();
  await t.c.tratar(P.salvar());
  await t.enviar(t.janela.alternarEmTeste(EM_TESTE.find((i) => i.id === outroGolpe)!)); // durante o await do painel.salvar
  for (const k of [...t.f1.pendentes().keys()]) t.f1.marcarSalvo(k);
  t.janela.aoSalvou();
  await t.enviar([P.pedirEstado()]);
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

  it('corrida: o golpe mexido durante o Salvar não foi salvo e não vira padrão; o que estava no pedido vira', async () => {
    const t = await ligarSalvarEMexer('bloqueio');
    const bloqueio = EM_TESTE.find((i) => i.id === 'bloqueio')!;
    expect(t.janela.padroes[investida.chave]).toBe(1); // estava ligado no pedido e foi salvo
    expect(t.janela.valores[bloqueio.chave]).toBe(1);
    expect(t.janela.padroes[bloqueio.chave]).toBe(0); // ligado depois do pedido: segue como mudança
    expect(mudancasDaJ(t.janela).map((m) => m.chave)).toEqual([bloqueio.chave]);
  });

  it('corrida: desligar o golpe durante o Salvar também não o adota (o padrão fica no que foi salvo)', async () => {
    const t = await ligarSalvarEMexer('investida');
    expect(t.janela.valores[investida.chave]).toBe(0);
    expect(t.janela.padroes[investida.chave]).toBe(0);
  });

  it('Salvar sem resposta (a batalha fechou): a marca do pedido sai e o `salvou` de outra origem não adota nada', async () => {
    const t = montar();
    await t.enviar(t.janela.alternarEmTeste(investida));
    t.janela.aoPedirSalvar();
    t.janela.aoSalvarSemResposta(); // o timeout de 8 s
    t.janela.aoSalvou(); // o `salvou` do Salvar no perfil / Padrão
    await t.enviar([P.pedirEstado()]);
    expect(t.janela.padroes[investida.chave]).toBe(0);
    expect(mudancasDaJ(t.janela).map((m) => m.chave)).toEqual([investida.chave]);
  });

  it('a adoção vale uma vez: um estado depois, sem novo Salvar, não adota o que foi mexido a seguir', async () => {
    const t = await ligarESalvar(true);
    const folga = EM_TESTE.find((i) => i.id === 'giro-parede')!; // claude---(opcoes-j) a folga saiu; a parede é outro interruptor arcade 0/1
    await t.enviar(t.janela.alternarEmTeste(folga));
    await t.enviar([P.pedirEstado()]); // um estado qualquer, sem Salvar
    expect(t.janela.padroes[folga.chave]).not.toBe(t.janela.valores[folga.chave]);
    expect(mudancasDaJ(t.janela).map((m) => m.chave)).toEqual([folga.chave]);
  });
});
