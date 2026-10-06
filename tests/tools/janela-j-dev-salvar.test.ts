// claude---(janela-j)
// O "Salvar alterados" da aba Dev leva TUDO o que está alterado: o que é da J (inclusive os golpes mexidos na janela, que moram fora do painel F1 até o
// Salvar da J os levar) pelo Salvar da J, e o resto do catálogo pelo do F1, sem repetir chave. Antes só saía o do F1 e os golpes ficavam de fora, sem
// aviso (a mesma classe do bug antigo do controles.*). A batalha é a de mentira do painel-b (F1 de verdade); a aba usa o canal do F1 de mentira.
import { describe, expect, it } from 'vitest';
import * as A from '../../src/tools/ajustes/protocolo.ts';
import { EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts';
import { DevAcoes } from '../../src/tools/painel-arcade/nova/dev-acoes.ts';
import { DevCanal } from '../../src/tools/painel-arcade/nova/dev-canal.ts';
import type { Mensagem } from '../../src/tools/painel-arcade/protocolo.ts';
import { montar as batalha } from './painel-b-base.ts';
import { canalFalso } from './janela-j-base.ts';
import { controles, doF1, estadoF1, outro } from './janela-j-dev-base.ts';

/** a aba Dev ligada ao EstadoJanela e à batalha de mentira; o que ela manda pelo canal da J vai para o canal de verdade da batalha */
function ligar() {
  const t = batalha(), f1 = canalFalso(), enviadasJ: Mensagem[] = [];
  const acoes = new DevAcoes(t.janela, new DevCanal(f1, () => {}), (ms) => { enviadasJ.push(...ms); }, controles);
  const entregarJ = async (): Promise<string> => {
    for (const m of enviadasJ.splice(0)) await t.c.tratar(m);
    const s = t.enviadas.filter((m) => m.tipo === 'salvou').at(-1);
    return s && s.tipo === 'salvou' ? s.texto : '';
  };
  return { t, f1, enviadasJ, acoes, entregarJ };
}
const investida = EM_TESTE.find((i) => i.id === 'investida')!;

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

  it('desligar o golpe de volta ao padrão tira o Salvar da J (nada alterado)', async () => {
    const { t, enviadasJ, acoes } = ligar();
    await t.enviar(t.janela.alternarEmTeste(investida));
    await t.enviar(t.janela.alternarEmTeste(investida));
    acoes.salvarAlterados();
    expect(enviadasJ).toEqual([]);
  });
});
