// claude---(janela-arcade)
// O lado da batalha do canal da janela arcade, com um painel e um canal de mentira (sem DOM, sem BroadcastChannel).
import { describe, it, expect } from 'vitest';
import { ARCADE_NEUTRO } from '../../src/content/compilar-arcade.ts';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import type { Mensagem } from '../../src/tools/painel-arcade/protocolo.ts';
import { CanalArcade } from '../../src/tools/visao/canal-arcade.ts';
import type { PainelDoCanal } from '../../src/tools/visao/canal-arcade.ts';

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados); // claude---(testes-camadas) o catálogo uma vez por arquivo (compilar os beys custa ~3 s)
const ids = [...dados.beys.keys()].sort();

function montar(replay = false, injetar = true) {
  const valores = new Map<string, number>(); // claude---(consertos-pequenos) o painel de mentira aceita também controles.* numérico
  const salvos: string[][] = [];
  const painel: PainelDoCanal = {
    mudar: (chave, si) => {
      if (!chave.startsWith('arcade.') && chave !== 'fisica.lancadorRpm' && !chave.startsWith('tips.') && !chave.startsWith('controles.')) return false;
      valores.set(chave, si); return true;
    },
    valorDe: (chave) => valores.get(chave) ?? 1,
    alterada: (chave) => valores.has(chave),
    salvar: async (filtro = () => true) => { const s = [...valores.keys()].filter((k) => filtro(k)); salvos.push(s); return `salvo ${s.join(', ')}`; },
    digitando: () => false,
  };
  const enviadas: Mensagem[] = [];
  const canal = { postMessage: (m: unknown) => { enviadas.push(P.lerMensagem(m)!); }, onmessage: null as ((e: { data: unknown }) => void) | null };
  const lancados: boolean[] = [];
  const indices: [number, number] = [0, 1];
  const ligacao = { painel, ids, indices, lancar: (r: boolean) => { lancados.push(r); }, semente: () => 77, replay: () => replay };
  const c = new CanalArcade(ligacao, dados, canal, undefined, injetar ? catalogo : undefined);
  const receber = async (m: Mensagem): Promise<void> => { await c.tratar(m); };
  return { c, canal, enviadas, lancados, indices, valores, salvos, receber };
}

describe('canal da janela arcade, lado da batalha', () => {
  // claude---(testes-camadas) os testes passam o catálogo já calculado; este é o caso com o construtor padrão real (ele mesmo chama listarParametros)
  it('o catálogo injetado e o do construtor padrão dão o mesmo estado', async () => {
    const [com, sem] = [montar(false, true), montar(false, false)];
    await com.receber(P.pedirEstado());
    await sem.receber(P.pedirEstado());
    expect(sem.enviadas.at(-1)).toEqual(com.enviadas.at(-1));
    expect(Object.keys((com.enviadas.at(-1) as { valores: object }).valores).length).toBeGreaterThan(50);
  });

  it('pedir-estado: responde com o par, a semente e o valor de cada botão da janela', async () => {
    const t = montar();
    await t.receber(P.pedirEstado());
    const e = t.enviadas.at(-1)!;
    expect(e.tipo).toBe('estado');
    if (e.tipo !== 'estado') return;
    expect([e.vermelho, e.azul, e.semente, e.fisicaPura, e.replay]).toEqual([ids[0], ids[1], 77, false, false]);
    expect(Object.keys(e.valores)).toContain('arcade.choque.forca');
    expect(Object.keys(e.valores)).toContain('fisica.lancadorRpm');
  });

  it('o canal recebe pelo onmessage e ignora o que não é do protocolo', async () => {
    const t = montar();
    t.canal.onmessage!({ data: { tipo: 'lixo' } });
    t.canal.onmessage!({ data: P.pedirEstado() });
    await new Promise((r) => setTimeout(r, 0));
    expect(t.enviadas.map((m) => m.tipo)).toEqual(['estado']);
  });

  it('mudar: só chave da janela chega ao painel (uma chave de ponta mandada por engano não passa); não relança', async () => {
    const t = montar();
    await t.receber(P.mudar('arcade.giro.ar', 0.5));
    await t.receber(P.mudar('tips.rf.atrito', 0.3));
    expect([...t.valores]).toEqual([['arcade.giro.ar', 0.5]]);
    expect(t.lancados).toEqual([]);
  });

  it('claude---(consertos-pequenos) a guia numérica da Investida vai ao valor do painel (tuning da próxima rodada), não ao interruptor de golpe', async () => {
    const t = montar();
    await t.receber(P.mudar('controles.investida.guiaAceleracao', 5));
    await t.receber(P.mudar('controles.investida.guiaCadaS', 0.02));
    expect([...t.valores]).toEqual([['controles.investida.guiaAceleracao', 5], ['controles.investida.guiaCadaS', 0.02]]);
    expect(t.c.golpes()).toEqual({}); // nada virou interruptor (valor >= 0,5 não liga a "guiaAceleracao")
    await t.receber(P.pedirEstado());
    const e = t.enviadas.at(-1)!;
    if (e.tipo !== 'estado') throw new Error('sem estado');
    expect(e.valores['controles.investida.guiaAceleracao']).toBe(5);
    expect(e.alterados).toContain('controles.investida.guiaCadaS');
    // o interruptor continua sendo interruptor
    await t.receber(P.mudar('controles.investida.teleguiada', 1));
    expect(t.c.golpes()).toEqual({ teleguiada: true });
  });

  it('relançar: semente nova; repetir: a mesma; par: troca os índices e relança com semente nova', async () => {
    const t = montar();
    await t.receber(P.relancar());
    await t.receber(P.repetir());
    await t.receber(P.trocarPar(ids[3]!, ids[2]!));
    expect(t.lancados).toEqual([false, true, false]);
    expect(t.indices).toEqual([3, 2]);
    await t.receber(P.trocarPar('nao-existe', ids[0]!));
    expect(t.indices).toEqual([3, 2]);
  });

  it('física pura: a rodada seguinte usa ARCADE_NEUTRO até religar; no replay o botão não vale', async () => {
    const t = montar();
    expect(t.c.arcade()).toBeUndefined();
    await t.receber(P.fisicaPura(true));
    expect(t.c.arcade()).toBe(ARCADE_NEUTRO);
    expect(t.c.linhaHud()).toMatch(/FÍSICA PURA/);
    await t.receber(P.fisicaPura(false));
    expect(t.c.arcade()).toBeUndefined();
    const r = montar(true);
    await r.receber(P.fisicaPura(true));
    await r.receber(P.trocarPar(ids[3]!, ids[2]!));
    expect(r.c.arcade()).toBeUndefined();
    expect(r.indices).toEqual([0, 1]);
  });

  it('salvar: só as chaves arcade alteradas, nunca o lançador; responde o texto e o estado', async () => {
    const t = montar();
    await t.receber(P.mudar('arcade.giro.ar', 0.5));
    await t.receber(P.mudar('fisica.lancadorRpm', 500));
    await t.receber(P.salvar());
    expect(t.salvos).toEqual([['arcade.giro.ar']]);
    expect(t.enviadas.map((m) => m.tipo).slice(-2)).toEqual(['salvou', 'estado']);
  });
});
