// claude---(painel-b)
// A janela J do mockup B2: sensações prontas, ajuste fino (controles nomeados), Avançado e a seção Em teste.
import { describe, it, expect } from 'vitest';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { EstadoPainel } from '../../src/tools/painel/estado.ts';
import { CONTROLES, valoresEm } from '../../src/tools/painel-arcade/controles-nomeados.ts';
import { EM_TESTE, ligadoEm } from '../../src/tools/painel-arcade/em-teste.ts';
import { EstadoJanela } from '../../src/tools/painel-arcade/estado-janela.ts';
import { agruparPorCategoria, nomeLegivel } from '../../src/tools/painel-arcade/categorias.ts';
import { botoesArcade } from '../../src/tools/painel-arcade/modelo.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import type { Mensagem } from '../../src/tools/painel-arcade/protocolo.ts';
import { SENSACOES, barras, sensacaoAtual } from '../../src/tools/painel-arcade/sensacoes.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { CanalArcade } from '../../src/tools/visao/canal-arcade.ts';
import type { PainelDoCanal } from '../../src/tools/visao/canal-arcade.ts';
import type { GolpesLigados } from '../../src/tools/controles/controlador.ts';

const dados = await carregarDadosNode();
const ids = [...dados.beys.keys()].sort();
const botoes = botoesArcade(listarParametros(dados));
const doArcade = Object.fromEntries(botoes.map((s) => [s.chave, s.valorSi]));
const padroes = { arcade: doArcade, realista: { ...doArcade, ...dados.presetsArcade.get('realista')?.tuning }, pura: doArcade };
const porChave = (ms: readonly Mensagem[]): Record<string, number> => Object.fromEntries(ms.flatMap((m) => (m.tipo === 'mudar' ? [[m.chave, m.valor]] : [])));

/** A batalha de mentira com o F1 de verdade (EstadoPainel): o que o canal grava vale para o `dados` da rodada seguinte. */
function montar(replay = false) {
  const painelF: { ligados: GolpesLigados } = { ligados: { investida: false, bloqueio: false, desvio: false, cpu: false } }; // o painel F da batalha: todos explícitos, como o de verdade
  const f1 = new EstadoPainel(listarParametros(dados), dados.tuning);
  const painel: PainelDoCanal = {
    mudar: (k, v) => f1.mudar(k, v), valorDe: (k) => f1.valorDe(k), alterada: (k) => f1.alterada(k),
    salvar: async (filtro = () => true) => `salvou ${[...f1.pendentes().keys()].filter(filtro).join(',')}`, digitando: () => false,
  };
  const enviadas: Mensagem[] = [];
  const canal = { postMessage: (m: unknown) => { enviadas.push(P.lerMensagem(m)!); }, onmessage: null as ((e: { data: unknown }) => void) | null };
  const c = new CanalArcade({ painel, ids, indices: [0, 1], lancar: () => {}, semente: () => 1, replay: () => replay, golpes: () => painelF.ligados }, dados, canal, null);
  const ultimo = () => { const e = enviadas.at(-1)!; if (e.tipo !== 'estado') throw new Error('sem estado'); return e; };
  const janela = new EstadoJanela(botoes, padroes);
  /** a janela manda as mensagens ao canal e recebe o estado de volta */
  const enviar = async (ms: Mensagem[]): Promise<void> => { for (const m of ms) await c.tratar(m); await c.tratar(P.pedirEstado()); janela.receber(ultimo()); };
  /** a próxima rodada como o lancar() da batalha a monta (dados com o F1, CPU no 2P) */
  const rodada = () => novaRodada(criarContexto(f1.dados(dados)), ids[0]!, ids[1]!, 1, c.arcade(), [], undefined, [false, true], false, c.golpes());
  return { c, f1, janela, enviar, ultimo, rodada, enviadas, painelF };
}

describe('sensações prontas', () => {
  it('são 5, com id e nome distintos, e só usam chaves que existem no catálogo, dentro da faixa', () => {
    expect(SENSACOES).toHaveLength(5);
    expect(new Set(SENSACOES.map((s) => s.id)).size).toBe(5);
    expect(SENSACOES.map((s) => s.nome)).not.toContain('Realista'); // o modo do topo não se repete
    for (const s of SENSACOES) for (const [k, v] of Object.entries(s.valores)) {
      const b = botoes.find((x) => x.chave === k);
      expect(b, k).toBeDefined();
      expect(v).toBeGreaterThanOrEqual(b!.minSi);
      expect(v).toBeLessThanOrEqual(b!.maxSi);
    }
  });

  it('clicar aplica as chaves da sensação; mexer num ajuste depois vira "<sensação> + ajustes"', () => {
    const j = new EstadoJanela(botoes, padroes);
    const porrada = SENSACOES.find((s) => s.id === 'porrada')!;
    const ms = j.aplicarSensacao(porrada);
    expect(porChave(ms)).toEqual(porrada.valores);
    expect(ms.at(-1)).toEqual(P.pedirEstado());
    expect(j.rotulo()).toBe('Porrada');
    j.mudar('arcade.choque.forca', 60);
    expect(j.rotulo()).toBe('Porrada + ajustes');
    expect(sensacaoAtual({}, new Set(), null)).toEqual({ id: null, ajustes: false });
  });

  it('as mini-barras saem dos valores: Porrada bate mais e machuca mais que o Treino calmo', () => {
    const porrada = barras(SENSACOES.find((s) => s.id === 'porrada')!), calmo = barras(SENSACOES.find((s) => s.id === 'calmo')!);
    expect(porrada.batidas).toBeGreaterThan(calmo.batidas);
    expect(porrada.dano).toBeGreaterThan(calmo.dano);
    expect(porrada.duracao).toBeLessThan(calmo.duracao);
    for (const b of [porrada, calmo]) for (const x of Object.values(b)) expect(x >= 0 && x <= 1).toBe(true);
  });
});

describe('ajuste fino: controles nomeados', () => {
  it('o controle mexe nas chaves do mapa, nas posições nomeadas e entre elas', () => {
    const j = new EstadoJanela(botoes, padroes);
    const forca = CONTROLES.find((c) => c.id === 'forca')!, dano = CONTROLES.find((c) => c.id === 'dano')!;
    expect(porChave(j.aplicarControle(forca, 3))).toEqual({ 'arcade.choque.forca': 125 });
    expect(j.valores['arcade.choque.forca']).toBe(125);
    expect(Object.keys(porChave(j.aplicarControle(dano, 2))).sort()).toEqual(['arcade.dano.escalaDano', 'arcade.dano.tetoDano']);
    const meio = valoresEm(dano, 2.5);
    expect(meio[0]).toBeCloseTo(750, 6);
    expect(j.posicao(forca)).toBeCloseTo(3, 6);
  });

  it('voltar só aquele controle devolve as chaves dele ao padrão do preset e deixa as outras', () => {
    const j = new EstadoJanela(botoes, padroes);
    const forca = CONTROLES.find((c) => c.id === 'forca')!;
    j.aplicarControle(forca, 3);
    j.mudar('arcade.jogo.velocidade', 1.5);
    expect(j.controleMudou(forca)).toBe(true);
    j.voltar(forca.chaves);
    expect(j.controleMudou(forca)).toBe(false);
    expect(j.valores['arcade.jogo.velocidade']).toBe(1.5);
  });

  it('todo controle usa só chaves do catálogo, e a 1ª chave é monótona ao longo das posições', () => {
    for (const c of CONTROLES) {
      for (const k of c.chaves) expect(botoes.some((b) => b.chave === k), k).toBe(true);
      const xs = c.posicoes.map((p) => p.valores[0]!);
      const cresce = xs.every((x, i) => i === 0 || x >= xs[i - 1]!), desce = xs.every((x, i) => i === 0 || x <= xs[i - 1]!);
      expect(cresce || desce, c.id).toBe(true);
    }
  });
});

describe('Realista: grupos desligados travam', () => {
  it('Dano e Duração(HP) vêm travados, a sensação só aplica o que o modo tem e a mensagem de chave desligada não sai', async () => {
    const t = montar();
    await t.enviar([P.preset('realista')]);
    const dano = CONTROLES.find((c) => c.id === 'dano')!;
    expect(t.janela.preset).toBe('realista');
    expect(t.janela.travadoDe(dano)).toBe('total');
    expect(t.janela.travadoDe(CONTROLES.find((c) => c.id === 'forca')!)).toBeNull();
    expect(t.janela.travadoDe(CONTROLES.find((c) => c.id === 'duracao')!)).toBe('parcial');
    expect(porChave(t.janela.aplicarControle(dano, 3))).toEqual({});
    const msgs = porChave(t.janela.aplicarSensacao(SENSACOES.find((s) => s.id === 'porrada')!));
    expect(Object.keys(msgs)).not.toContain('arcade.dano.escalaDano');
    expect(msgs['arcade.choque.forca']).toBe(110);
  });
});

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

describe('Avançado', () => {
  it('nenhum slider técnico aparece com a chave crua no lugar do nome', () => {
    for (const b of botoes.filter((x) => !x.chave.startsWith('controles.'))) {
      const n = nomeLegivel(b);
      expect(n, b.chave).not.toBe(b.chave);
      expect(n.includes('.'), n).toBe(false);
    }
    expect(nomeLegivel({ ...botoes[0]!, chave: 'arcade.nova.corteFino', nome: 'arcade.nova.corteFino' })).toBe('Corte fino');
  });

  it('agrupa por categoria pelo prefixo, sem os interruptores dos golpes, e todo slider cai em algum grupo', () => {
    const tecnicos = botoes.filter((b) => !b.chave.startsWith('controles.'));
    const grupos = agruparPorCategoria(tecnicos);
    expect(grupos.reduce((n, g) => n + g.sliders.length, 0)).toBe(tecnicos.length);
    expect(grupos.map((g) => g.categoria)).toEqual(expect.arrayContaining(['Choque', 'Giro', 'Vida e dano', 'Estabilidade', 'Atributos', 'Jogo']));
    expect(grupos.find((g) => g.categoria === 'Choque')!.sliders.map((s) => s.chave)).toContain('arcade.choque.forca');
    for (const b of tecnicos) expect(b.fonte.length, b.chave).toBeGreaterThan(0);
  });
});
