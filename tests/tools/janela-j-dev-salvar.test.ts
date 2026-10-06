// claude---(janela-j)
// O "Salvar alterados" da aba Dev leva TUDO o que está alterado: o que é da J (inclusive os golpes mexidos na janela, que moram fora do painel F1 até o
// Salvar da J os levar) pelo Salvar da J, e o resto do catálogo pelo do F1, sem repetir chave. Antes só saía o do F1 e os golpes ficavam de fora, sem
// aviso (a mesma classe do bug antigo do controles.*). A batalha é a de mentira do painel-b (F1 de verdade); a aba usa o canal do F1 de mentira.
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as A from '../../src/tools/ajustes/protocolo.ts';
import { EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts';
import { DevAcoes } from '../../src/tools/painel-arcade/nova/dev-acoes.ts';
import { DevCanal } from '../../src/tools/painel-arcade/nova/dev-canal.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import type { Mensagem } from '../../src/tools/painel-arcade/protocolo.ts';
import { montar as batalha } from './painel-b-base.ts';
import { canalFalso } from './janela-j-base.ts';
import { mudancasDaJ } from '../../src/tools/painel-arcade/nova/seu-ajuste.ts';
import { controles, doF1, estadoF1, outro } from './janela-j-dev-base.ts';

/** a aba Dev ligada ao EstadoJanela e à batalha de mentira; o que ela manda pelo canal da J vai para o canal de verdade da batalha */
function ligar(conectada = true) {
  const t = batalha(), f1 = canalFalso(), enviadasJ: Mensagem[] = [];
  // como o `enviar` do app.ts: o Salvar mandado à batalha marca o pedido no estado da J
  const mandar = (ms: Mensagem[]): void => { for (const m of ms) if (m.tipo === 'salvar') t.janela.aoPedirSalvar(); enviadasJ.push(...ms); };
  const dev = new DevCanal(f1, () => {}), acoes = new DevAcoes(t.janela, dev, mandar, controles);
  if (conectada) f1.responder(estadoF1({}, [])); // a batalha respondeu ao F1: conectada
  const entregarJ = async (): Promise<string> => {
    for (const m of enviadasJ.splice(0)) await t.c.tratar(m);
    const s = t.enviadas.filter((m) => m.tipo === 'salvou').at(-1);
    return s && s.tipo === 'salvou' ? s.texto : '';
  };
  return { t, f1, enviadasJ, acoes, entregarJ, dev };
}
const investida = EM_TESTE.find((i) => i.id === 'investida')!;

afterEach(() => { vi.useRealTimers(); });

describe('Salvar alterados da aba Dev', () => {
  it('golpe mexido na J: sai o Salvar da J (que o leva), não o do F1', async () => {
    const { t, f1, enviadasJ, acoes, entregarJ } = ligar();
    await t.enviar(t.janela.alternarEmTeste(investida));
    expect(t.janela.mudouDoPadrao(investida.chave)).toBe(true);
    acoes.salvarAlterados();
    expect(enviadasJ).toEqual([{ tipo: 'salvar' }]);
    expect(f1.enviadas).toEqual([]); // nada do F1 para salvar: o canal do F1 não ouve
    expect(await entregarJ()).toContain(investida.chave); // o golpe chegou ao Salvar (o F1 de mentira devolve as chaves que o filtro deixou passar)
  });

  it('J e F1 juntos: o F1 recebe só as chaves que não são da J, o Salvar da J recebe o resto', async () => {
    const { t, f1, enviadasJ, acoes, entregarJ } = ligar();
    await t.enviar(t.janela.alternarEmTeste(investida));
    acoes.mudar(doF1, outro(doF1));
    f1.responder(estadoF1({ [doF1.chave]: outro(doF1) / doF1.fator }, [doF1.chave, investida.chave, 'arcade.giro.ar']));
    f1.enviadas.length = 0;
    acoes.salvarAlterados();
    expect(enviadasJ).toEqual([{ tipo: 'salvar' }]);
    expect(f1.enviadas).toEqual([A.salvar([doF1.chave])]); // a chave da J, mesmo pendente no F1, não vai pelo canal do F1
    expect(await entregarJ()).toContain(investida.chave);
  });

  it('só chave do F1: o Salvar do F1, e o da J não sai', () => {
    const { f1, enviadasJ, acoes } = ligar();
    f1.responder(estadoF1({}, [doF1.chave]));
    f1.enviadas.length = 0;
    acoes.salvarAlterados();
    expect(f1.enviadas).toEqual([A.salvar([doF1.chave])]);
    expect(enviadasJ).toEqual([]);
  });

  it('nada alterado: só o F1 responde (para a aba dizer algo), sem Salvar da J', () => {
    const { f1, enviadasJ, acoes } = ligar();
    acoes.salvarAlterados();
    expect(f1.enviadas).toEqual([A.salvar([])]);
    expect(enviadasJ).toEqual([]);
  });

  it('sem a batalha conectada: nada sai (nem pelo F1 nem pela J), a aba diz por quê e o pedido não fica marcado', async () => {
    const { t, f1, enviadasJ, acoes, dev } = ligar(false);
    expect(dev.conectada).toBe(false);
    await t.enviar(t.janela.alternarEmTeste(investida));
    acoes.salvarAlterados();
    expect(enviadasJ).toEqual([]);
    expect(f1.enviadas).toEqual([]);
    expect(dev.mensagem).toContain('não está conectada');
    // um `salvou` de outra origem (Salvar no perfil) não adota o golpe que nunca foi salvo
    t.janela.aoSalvou();
    await t.enviar([P.pedirEstado()]);
    expect(t.janela.padroes[investida.chave]).toBe(0);
    expect(mudancasDaJ(t.janela).map((m) => m.chave)).toEqual([investida.chave]);
  });

  it('conectada mas sem resposta em 8 s (a batalha fechou): a marca sai e o `salvou` de outra origem não adota o golpe', async () => {
    vi.useFakeTimers();
    const { t, enviadasJ, acoes } = ligar();
    await t.enviar(t.janela.alternarEmTeste(investida));
    acoes.salvarAlterados();
    expect(enviadasJ).toEqual([{ tipo: 'salvar' }]);
    vi.advanceTimersByTime(8000);
    t.janela.aoSalvou();
    await t.enviar([P.pedirEstado()]);
    expect(t.janela.padroes[investida.chave]).toBe(0);
  });

  it('desligar o golpe de volta ao padrão tira o Salvar da J (nada alterado)', async () => {
    const { t, enviadasJ, acoes } = ligar();
    await t.enviar(t.janela.alternarEmTeste(investida));
    await t.enviar(t.janela.alternarEmTeste(investida));
    acoes.salvarAlterados();
    expect(enviadasJ).toEqual([]);
  });
});
