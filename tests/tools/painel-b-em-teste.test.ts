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
    // claude---(volta-estabilidade)
    expect(EM_TESTE.map((i) => i.id)).toEqual(
      expect.arrayContaining(['investida', 'cpu', 'bloqueio', 'desvio', 'folga', 'formula-tipo', 'eixo-firme', 'firmeza-cone'])
    );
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

  it('as chaves arcade da lista ligam e desligam; o eixo firme liga no valor do tuning', async () => { // claude---(volta-estabilidade)
    const t = montar();
    const folga = EM_TESTE.find((i) => i.id === 'folga')!, eixo = EM_TESTE.find((i) => i.id === 'eixo-firme')!;
    await t.enviar(t.janela.alternarEmTeste(folga));
    expect(t.f1.valorDe(folga.chave)).toBe(1);
    await t.enviar(t.janela.alternarEmTeste(eixo)); // o padrão do tuning já é 100 (ligado): o 1º clique desliga
    expect(t.f1.valorDe(eixo.chave)).toBe(0);
    await t.enviar(t.janela.alternarEmTeste(eixo));
    expect(t.f1.valorDe(eixo.chave)).toBe(padroes.arcade[eixo.chave]);
  });

  it('o Salvar grava também os interruptores dos golpes ligados na janela', async () => { // claude---(salvar-j) antes ficavam de fora sem aviso
    const t = montar();
    const investida = EM_TESTE.find((i) => i.id === 'investida')!;
    await t.enviar(t.janela.alternarEmTeste(investida));
    await t.enviar(t.janela.alternarEmTeste(EM_TESTE.find((i) => i.id === 'folga')!));
    await t.c.tratar(P.salvar());
    const salvou = t.enviadas.filter((m) => m.tipo === 'salvou').at(-1);
    const texto = salvou && salvou.tipo === 'salvou' ? salvou.texto : '';
    expect(texto).toContain(investida.chave); // o F1 de mentira devolve as chaves que o filtro deixou passar
    expect(texto).toContain('arcade.estabilidade.folga');
    expect(botoes.find((b) => b.chave === investida.chave)!.salva).toBe(true);
  });
});

describe('Em teste × sensação', () => {
  // claude---(j-ajustes)
  it('a sensação põe o cambaleio e a firmeza no valor dela (agora só o Ajuste fino os controla); desligados pelo preset, ela não os liga', async () => {
    const t = montar();
    const duelo = SENSACOES.find((s) => s.id === 'duelo')!, calmo = SENSACOES.find((s) => s.id === 'calmo')!;
    await t.enviar(t.janela.aplicarSensacao(calmo));
    expect(t.f1.valorDe('arcade.estabilidade.amortecimento')).toBe(300);
    expect(t.f1.valorDe('arcade.estabilidade.firmeza')).toBe(6);
    await t.enviar(t.janela.aplicarSensacao(duelo));
    expect(t.f1.valorDe('arcade.estabilidade.amortecimento')).toBe(100);
    await t.enviar([P.preset('realista')]);
    const ms = porChave(t.janela.aplicarSensacao(calmo));
    expect(Object.keys(ms)).not.toContain('arcade.estabilidade.amortecimento');
    expect(Object.keys(ms)).not.toContain('arcade.estabilidade.firmeza');
  });
});
