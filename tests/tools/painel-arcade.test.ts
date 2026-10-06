// claude---(janela-arcade)
// A lógica pura da janela arcade: protocolo do canal, sliders a partir do catálogo, textos do hover e grupos por tipo.
import { describe, it, expect } from 'vitest';
import { listarParametros } from '../../src/content/parametros.ts';
import type { Parametro } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { CONTROLES_NUMERICOS, NAO_SALVA, SEM_CONSUMIDOR, agruparPorTipo, botoesArcade, formatar, siDe } from '../../src/tools/painel-arcade/modelo.ts';
import { CHAVES_DE_CONTROLES_EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts'; // claude---(batalha-ativa)
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import { DICAS_BOTOES, SEM_DESCRICAO, TEXTOS, textoDe } from '../../src/tools/painel-arcade/textos.ts';

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados);
const botoes = botoesArcade(catalogo);
const por = (chave: string) => botoes.find((b) => b.chave === chave)!;

describe('protocolo do canal', () => {
  const estado = P.estado({
    vermelho: 'a', azul: 'b', semente: 42, valores: { 'arcade.giro.ar': 0.6, 'arcade.chave.que.ainda.nao.existe': 3 },
    alterados: ['arcade.giro.ar'], fisicaPura: true, fisicaPuraNaRodada: false, replay: false,
  });

  it('toda mensagem montada volta igual depois de passar pelo canal (clone estruturado = JSON aqui)', () => {
    const todas = [P.pedirEstado(), P.mudar('arcade.giro.ar', 0.5), P.relancar(), P.repetir(), P.trocarPar('x', 'y'),
      P.fisicaPura(true), P.fisicaPura(false), P.salvar(), P.salvou('salvo arcade.giro.ar'), estado];
    for (const m of todas) expect(P.lerMensagem(JSON.parse(JSON.stringify(m)))).toEqual(m);
    expect(P.CANAL_ARCADE).toBe('beyblade-arcade');
  });

  it('chave desconhecida em valores passa (a chave nova de outra branch não quebra a janela)', () => {
    const lida = P.lerMensagem(estado);
    expect(lida?.tipo === 'estado' && lida.valores['arcade.chave.que.ainda.nao.existe']).toBe(3);
  });

  it('recusa o que não é do protocolo: outro tipo, campo faltando, número não finito, valor de texto', () => {
    for (const x of [null, 1, 'mudar', [], {}, { tipo: 'outro' }, { tipo: 'mudar', chave: 'k' }, { tipo: 'mudar', chave: '', valor: 1 },
      { tipo: 'mudar', chave: 'k', valor: Number.NaN }, { tipo: 'mudar', chave: 'k', valor: Infinity }, { tipo: 'par', vermelho: 'a' },
      { tipo: 'fisica-pura', ligada: 'sim' }, { ...estado, semente: '1' }, { ...estado, valores: { k: '1' } }, { ...estado, alterados: [1] }]) {
      expect(P.lerMensagem(x)).toBeNull();
    }
  });
});

describe('sliders a partir do catálogo', () => {
  it('um slider por chave do bloco arcade com faixa (mais o lançador), menos as sem consumidor; nada fixo no código', () => {
    // claude---(painel-b) dos golpes só os interruptores
    const esperadas = catalogo.filter(
      (p) => (p.bloco === 'arcade' || p.chave === 'fisica.lancadorRpm') && p.faixa && p.faixa.max > p.faixa.min && !SEM_CONSUMIDOR.has(p.chave) && !(
        p.chave.startsWith('controles.') && !p.chave.endsWith('.ligado') && !CHAVES_DE_CONTROLES_EM_TESTE.has(p.chave) && !CONTROLES_NUMERICOS.has(p.chave)
      )
    ).map((p) => p.chave);
    expect(botoes.map((b) => b.chave).sort()).toEqual(esperadas.sort());
    expect(botoes.map((b) => b.chave)).toContain('arcade.lancador.forcaMin'); // claude---(lancamento-forca) o puxão agora tem consumidor (atrás do toggle)
    expect(botoes.map((b) => b.chave)).toContain('fisica.lancadorRpm');
    expect(botoes.map((b) => b.chave)).toContain('arcade.choque.forca');
    for (const b of botoes) {
      const p = catalogo.find((x) => x.chave === b.chave)!;
      expect([b.minSi, b.maxSi, b.valorSi]).toEqual([p.faixa!.min, p.faixa!.max, p.valor]);
    }
  });

  it('claude---(consertos-pequenos) a guia da Investida teleguiada (guiaAceleracao, guiaCadaS) aparece com a faixa do catálogo; '
    + 'os outros números dos golpes não', () => {
    for (const k of ['controles.investida.guiaAceleracao', 'controles.investida.guiaCadaS']) {
      const p = catalogo.find((x) => x.chave === k)!, b = botoes.find((x) => x.chave === k);
      expect(b, k).toBeDefined();
      expect([b!.minSi, b!.maxSi, b!.valorSi]).toEqual([p.faixa!.min, p.faixa!.max, p.valor]);
    }
    for (const k of ['controles.investida.impulso', 'controles.cpu.alcance', 'controles.barra.inicial']) expect(botoes.map((b) => b.chave)).not.toContain(k);
  });

  it('unidade humana: N no choque, adimensional com 2 casas no giro, rpm sem casa no lançador', () => {
    expect(por('arcade.choque.forca')).toMatchObject({ unidade: 'N', fator: 1 });
    expect(por('arcade.giro.ar')).toMatchObject({ unidade: '', casas: 2, passo: 0.01 });
    expect(por('fisica.lancadorRpm')).toMatchObject({ unidade: 'rpm', casas: 0 });
    expect(formatar(por('arcade.giro.ar'), 0.6)).toBe('0,60');
    expect(formatar(por('arcade.choque.forca'), 75)).toMatch(/^75(,0)? N$/);
    expect(formatar(por('fisica.lancadorRpm'), (5000 * 2 * Math.PI) / 60)).toBe('5000 rpm');
  });

  it('nas pontas o slider devolve a ponta exata da faixa em SI; no meio, humano ÷ fator', () => {
    const rpm = por('fisica.lancadorRpm');
    expect(siDe(rpm, rpm.max)).toBe(rpm.maxSi);
    expect(siDe(rpm, rpm.min)).toBe(rpm.minSi);
    expect(siDe(rpm, rpm.min - 1)).toBeCloseTo(((rpm.min - 1) * 2 * Math.PI) / 60, 12); // claude---(configs-livres) abaixo da medida vale (sem prender)
    expect(siDe(rpm, 4500)).toBeCloseTo((4500 * 2 * Math.PI) / 60, 12);
  });

  it('o lançador não é salvo pela janela; os botões arcade são', () => {
    expect(NAO_SALVA.has('fisica.lancadorRpm')).toBe(true);
    expect(por('fisica.lancadorRpm').salva).toBe(false);
    expect(por('arcade.giro.ar').salva).toBe(true);
  });
});

describe('textos do hover', () => {
  it('toda chave da janela tem texto ou cai no "sem descrição ainda" com o nome da chave', () => {
    for (const b of botoes) {
      const t = TEXTOS[b.chave];
      expect(b.descricao).toBe(t ? t.descricao : SEM_DESCRICAO);
      expect(b.nome).toBe(t ? t.nome : b.chave);
    }
  });

  it('chave nova sem texto (inventada aqui) aparece com o nome da chave e "sem descrição ainda"', () => {
    expect(textoDe('arcade.inventada.agora')).toEqual({ nome: 'arcade.inventada.agora', descricao: 'sem descrição ainda' });
    const p: Parametro = { ...catalogo.find((x) => x.chave === 'arcade.giro.ar')!, chave: 'arcade.inventada.agora' };
    expect(botoesArcade([p])[0]).toMatchObject({ nome: 'arcade.inventada.agora', descricao: SEM_DESCRICAO });
  });

  it('os textos do dono continuam e vêm primeiro; os dos números novos (painel-j-limpeza) entram depois', () => { // claude---(painel-j-limpeza)
    expect(Object.keys(TEXTOS).slice(0, 11)).toEqual(['arcade.choque.forca', 'arcade.giro.ar', 'arcade.giro.ponta', 'arcade.giro.pancada',
      'arcade.jogo.velocidade', 'arcade.estabilidade.firmeza', 'arcade.estabilidade.amortecimento', 'arcade.estabilidade.folga', 'arcade.atributos.formulaTipo',
      'arcade.ponta.tracao', 'fisica.lancadorRpm']);
    expect(Object.keys(TEXTOS)).toEqual(
      expect.arrayContaining(['arcade.atributos.modelo', 'arcade.atributos.notaK', 'arcade.status.modelo', 'controles.cpu.nivel'])
    );
    expect(TEXTOS['arcade.choque.forca']!.nome).toBe('Porrada do choque');
    expect(TEXTOS['arcade.giro.pancada']!.descricao).toMatch(/^Quanto do giro que um bey perde numa batida/);
    expect(DICAS_BOTOES.relancar).toBe('mesmos beys, semente nova');
  });
});

describe('beys por tipo', () => {
  it('grupos na ordem Ataque, Defesa, Stamina, Equilíbrio; só os que têm bey; por nome dentro', () => {
    const g = agruparPorTipo([
      { id: 'z', nome: 'Zeta', tipo: 'ataque' }, { id: 'e', nome: 'Eco', tipo: 'equilibrio' }, { id: 'a', nome: 'Alfa', tipo: 'ataque' },
      { id: 's', nome: 'Sigma', tipo: 'stamina' },
    ]);
    expect(g.map((x) => x.titulo)).toEqual(['Ataque', 'Stamina', 'Equilíbrio']);
    expect(g[0]!.beys.map((b) => b.id)).toEqual(['a', 'z']);
  });

  it('com os beys de data/, todo bey cai em exatamente um grupo', () => {
    const g = agruparPorTipo(dados.beys.values());
    expect(g.flatMap((x) => x.beys.map((b) => b.id)).sort()).toEqual([...dados.beys.keys()].sort());
  });
});
