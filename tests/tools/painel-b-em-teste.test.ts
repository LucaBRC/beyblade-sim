// claude---(painel-b) // claude---(faxina)
// A seção Em teste da janela J (continuação de painel-b.test.ts).
import { describe, it, expect } from 'vitest';
import { EM_TESTE, ligadoEm } from '../../src/tools/painel-arcade/em-teste.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import { SENSACOES } from '../../src/tools/painel-arcade/sensacoes.ts';
import { avancar, criarContexto } from '../../src/tools/visao/batalha.ts';
import { botoes, dados, montar, padroes, porChave } from './painel-b-base.ts';

describe('seção Em teste', () => {
  it('toda chave da lista existe no catálogo como interruptor da janela', () => {
    for (const i of EM_TESTE) expect(botoes.some((b) => b.chave === i.chave), i.chave).toBe(true);
    expect(EM_TESTE.map((i) => i.id)).toEqual(expect.arrayContaining(['investida', 'cpu', 'bloqueio', 'desvio', 'folga', 'formula-tipo', 'eixo-firme', 'firmeza-cone']));
  });

  it('ligar a Investida: a próxima rodada tem o controlador (por cima do painel F); desligar volta ao jogo sem golpes', async () => {
    const t = montar();
    const investida = EM_TESTE.find((i) => i.id === 'investida')!;
    expect(ligadoEm(investida, t.janela.valores[investida.chave])).toBe(false);
    expect(t.rodada().controle).toBeUndefined();
    await t.enviar(t.janela.alternarEmTeste(investida));
    expect(ligadoEm(investida, t.janela.valores[investida.chave])).toBe(true);
    const r = t.rodada();
    expect(r.controle).toBeDefined();
    for (let i = 0; i < 20; i++) avancar(r, criarContexto(t.f1.dados(dados))); // a rodada roda com o controlador
    await t.enviar(t.janela.alternarEmTeste(investida));
    expect(ligadoEm(investida, t.janela.valores[investida.chave])).toBe(false);
    expect(t.rodada().controle).toBeUndefined();
  });

  it('vale o que mexeu por último: o painel F (tecla F) depois da janela ganha, e a janela depois do F ganha', async () => {
    const t = montar();
    const investida = EM_TESTE.find((i) => i.id === 'investida')!;
    t.painelF.ligados = { ...t.painelF.ligados, investida: true }; // ligou no F
    await t.enviar([P.pedirEstado()]);
    expect(ligadoEm(investida, t.janela.valores[investida.chave])).toBe(true); // a janela mostra o que o F tem
    await t.enviar(t.janela.alternarEmTeste(investida)); // desliga na janela
    expect(t.c.golpes().investida).toBe(false);
    t.painelF.ligados = { ...t.painelF.ligados, investida: false, bloqueio: true }; // o F mexeu depois (outro golpe e o mesmo)
    expect(t.c.golpes()).toMatchObject({ investida: false, bloqueio: true });
    t.painelF.ligados = { ...t.painelF.ligados, investida: true };
    expect(t.c.golpes().investida).toBe(true); // a janela perdeu a vez
  });

  it('a Investida não existe no Realista nem na Física pura: travada, e o canal ignora a mensagem', async () => {
    const t = montar();
    const investida = EM_TESTE.find((i) => i.id === 'investida')!;
    for (const p of ['realista', 'pura'] as const) {
      await t.enviar([P.preset(p)]);
      expect(t.janela.desligados.has(investida.chave)).toBe(true);
      expect(t.janela.alternarEmTeste(investida).filter((m) => m.tipo === 'mudar')).toEqual([]);
      await t.c.tratar(P.mudar(investida.chave, 1));
      expect(t.c.golpes().investida).toBe(false);
    }
  });

  it('as chaves arcade da lista ligam e desligam; o eixo firme liga no valor do tuning', async () => {
    const t = montar();
    const folga = EM_TESTE.find((i) => i.id === 'folga')!, eixo = EM_TESTE.find((i) => i.id === 'eixo-firme')!;
    await t.enviar(t.janela.alternarEmTeste(folga));
    expect(t.f1.valorDe(folga.chave)).toBe(1);
    await t.enviar(t.janela.alternarEmTeste(eixo)); // o padrão do tuning já é 100 (ligado): o 1º clique desliga
    expect(t.f1.valorDe(eixo.chave)).toBe(0);
    await t.enviar(t.janela.alternarEmTeste(eixo));
    expect(t.f1.valorDe(eixo.chave)).toBe(padroes.arcade[eixo.chave]);
  });

  it('o Salvar não grava os interruptores dos golpes (só o dono os faz padrão)', async () => {
    const t = montar();
    const investida = EM_TESTE.find((i) => i.id === 'investida')!;
    await t.enviar(t.janela.alternarEmTeste(investida));
    await t.enviar(t.janela.alternarEmTeste(EM_TESTE.find((i) => i.id === 'folga')!)); // uma do arcade, para o Salvar ter o que gravar
    await t.c.tratar(P.salvar());
    const salvou = t.enviadas.filter((m) => m.tipo === 'salvou').at(-1);
    expect(t.ultimo().alterados).not.toContain(investida.chave); // não é do arcade: nem conta como alteração a salvar
    expect(salvou && salvou.tipo === 'salvou' ? salvou.texto : '').toBe('salvou arcade.estabilidade.folga'); // o F1 de mentira devolve as chaves que o filtro deixou passar
    expect(botoes.find((b) => b.chave === investida.chave)!.salva).toBe(false);
  });
});

describe('Em teste × sensação', () => {
  it('clicar numa sensação não religa o Eixo firme e a Firmeza que o Em teste desligou; ligados, ela os põe no valor dela', async () => {
    const t = montar();
    const eixo = EM_TESTE.find((i) => i.id === 'eixo-firme')!, firmeza = EM_TESTE.find((i) => i.id === 'firmeza-cone')!;
    const calmo = SENSACOES.find((s) => s.id === 'calmo')!, duelo = SENSACOES.find((s) => s.id === 'duelo')!;
    await t.enviar(t.janela.alternarEmTeste(eixo)); // o padrão já é ligado: desliga
    await t.enviar(t.janela.alternarEmTeste(firmeza));
    expect(t.janela.valores[eixo.chave]).toBe(0);
    const ms = porChave(t.janela.aplicarSensacao(duelo));
    expect(Object.keys(ms)).not.toContain(eixo.chave);
    expect(Object.keys(ms)).not.toContain(firmeza.chave);
    await t.enviar(t.janela.aplicarSensacao(duelo));
    expect(t.f1.valorDe(eixo.chave)).toBe(0);
    expect(t.janela.rotulo()).toBe('Duelo clássico'); // o que o modo não tem não conta como ajuste
    await t.enviar(t.janela.alternarEmTeste(eixo)); // ligando, volta ao valor do tuning
    expect(t.f1.valorDe(eixo.chave)).toBe(100);
    await t.enviar(t.janela.aplicarSensacao(calmo));
    expect(t.f1.valorDe(eixo.chave)).toBe(300); // ligado, a sensação manda no valor
  });

  it('no Realista (eixo firme e firmeza em 0 no preset) a sensação também não os liga', async () => {
    const t = montar();
    await t.enviar([P.preset('realista')]);
    const ms = porChave(t.janela.aplicarSensacao(SENSACOES.find((s) => s.id === 'calmo')!));
    expect(Object.keys(ms)).not.toContain('arcade.estabilidade.amortecimento');
    expect(Object.keys(ms)).not.toContain('arcade.estabilidade.firmeza');
  });
});
