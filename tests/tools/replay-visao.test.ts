// claude---(replay-visao)
// A visão abre um replay gravado e confere os hashes ao vivo, pelo mesmo caminho do laço de quadro (avancar da batalha,
// núcleo do VFX e fatos de contato ligados). Aqui sem tela: a sessão inteira tem de bater com o arquivo, bit a bit.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import type { Replay } from '../../src/tools/replay.ts';
import { rodarReplay } from '../../src/tools/replay.ts';
import { CADA_CONTATO, avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { DT, hashMundo } from '../../src/sim/mundo.ts';
import { limiaresDe } from '../../src/tools/visao/vfx/niveis.ts';
import { NucleoVfx } from '../../src/tools/visao/vfx/nucleo.ts';
import { SessaoReplay, avancarTicks, carregarReplay, nomeValido, passoAPasso } from '../../src/tools/visao/replay-visao.ts';

const dados = await carregarDadosNode();
const ler = (nome: string): Replay => JSON.parse(readFileSync(fileURLToPath(new URL(`../replays/${nome}.json`, import.meta.url)), 'utf8')) as Replay;
const nucleo = (): NucleoVfx => new NucleoVfx(limiaresDe(dados.vfx!), [0xe0504a, 0x5a8dee], CADA_CONTATO * DT);

function abrir(nome: string, replay = ler(nome)) {
  const sessao = new SessaoReplay(nome, replay, dados);
  const rodada = sessao.nova(), n = nucleo();
  n.novaRodada(rodada, sessao.ctx);
  return { sessao, rodada, n };
}

describe('replay na visão: nome e carga', () => {
  it('o nome só passa com letras minúsculas, dígitos, hífen e barra', () => {
    for (const ok of ['duelo-pegasus-ldrago', 'sem-manifold/duelo-pegasus-ldrago', 'solo-l2']) expect(nomeValido(ok)).toBe(true);
    for (const ruim of ['', '../x', 'Duelo', 'x.json', 'a b', 'a?b']) expect(nomeValido(ruim)).toBe(false);
  });

  it('nome inválido não chega ao fetch; resposta não ok, JSON torto e replay de 1 bey viram erro', async () => {
    let chamadas = 0;
    const json = { 'content-type': 'application/json' }, html = { 'content-type': 'text/html' };
    const buscar = (corpo: string, status = 200, headers = json) => async (): Promise<Response> => {
      chamadas++; return new Response(corpo, { status, headers });
    };
    await expect(carregarReplay('../x', buscar('{}'))).rejects.toThrow(/nome/);
    expect(chamadas).toBe(0);
    await expect(carregarReplay('nao-existe', buscar('nada', 404))).rejects.toThrow(/404/);
    // o fallback de SPA do Vite: 200 com o index.html quando o arquivo não existe
    await expect(carregarReplay('nao-existe', buscar('<!doctype html>', 200, html))).rejects.toThrow(/não encontrado/);
    await expect(carregarReplay('torto', buscar('{"beys": ['))).rejects.toThrow();
    await expect(carregarReplay('torto', buscar('{"beys": []}'))).rejects.toThrow(/formato/);
    await expect(carregarReplay('solo', buscar(JSON.stringify(ler('solo-pegasus'))))).rejects.toThrow(/2 beys/);
    const r = await carregarReplay(
      'duelo-pegasus-ldrago',
      async (url) => {
        expect(String(url)).toBe('/tests/replays/duelo-pegasus-ldrago.json');
        return new Response(JSON.stringify(ler('duelo-pegasus-ldrago')), { headers: json });
      }
    );
    expect(r.hashes.length).toBe(60);
  });
});

describe('replay na visão: conferência ao vivo', () => {
  for (const nome of ['duelo-pegasus-ldrago', 'lab-duelo-pegasus-ldrago', 'sem-manifold/duelo-pegasus-ldrago']) {
    it(`${nome}: a sessão inteira, pelo caminho da visão, confere todos os hashes gravados e para no último tick`, () => {
      const { sessao, rodada, n } = abrir(nome);
      expect(sessao.texto(rodada)).toMatch(/aguardando o 1º hash \(tick 1000\)/);
      avancarTicks(1000, rodada, sessao.ctx, n, sessao);
      expect(rodada.mundo.tick).toBe(1000);
      const total = sessao.replay.hashes.length; // 60 no duelo (30 s), 20 no lab (10 s)
      expect(sessao.texto(rodada)).toContain(`tick 1000 · hash ok (1/${total})`);
      avancarTicks(1e9, rodada, sessao.ctx, n, sessao);
      expect(rodada.mundo.tick).toBe(sessao.replay.ticks);
      expect(sessao.divergiu).toBeNull();
      expect(sessao.conferidos).toBe(sessao.replay.hashes.length);
      expect(sessao.fim(rodada)).toBe(true);
      expect(sessao.texto(rodada)).toContain(`FIM DO REPLAY · ${total}/${total} hashes ok`);
      expect(avancarTicks(10, rodada, sessao.ctx, n, sessao)).toBe(0);
    });
  }

  it('o laço de quadro não passa do fim: um replay cortado no tick 1005 para lá e confere o hash desse tick', () => {
    const base = ler('duelo-pegasus-ldrago');
    const curto = { ...base, ticks: 1005 };
    const replay: Replay = { ...curto, hashes: rodarReplay(curto, dados) };
    const { sessao, rodada, n } = abrir('duelo-pegasus-ldrago', replay);
    for (let i = 0; i < 20; i++) sessao.quadro(0.05, 1, false, rodada, sessao.ctx, n);
    expect(rodada.mundo.tick).toBe(1005);
    expect(sessao.conferidos).toBe(2);
    expect(sessao.divergiu).toBeNull();
    expect(sessao.fim(rodada)).toBe(true);
  });

  it('hash adulterado: DIVERGIU no tick certo', () => {
    const base = ler('duelo-pegasus-ldrago');
    const hashes = base.hashes.map((h) => (h.tick === 2000 ? { tick: 2000, hash: 'deadbeef' } : h));
    const { sessao, rodada, n } = abrir('duelo-pegasus-ldrago', { ...base, hashes });
    avancarTicks(3000, rodada, sessao.ctx, n, sessao);
    expect(sessao.divergiu?.tick).toBe(2000);
    expect(sessao.texto(rodada)).toMatch(/DIVERGIU no tick 2000/);
  });
});

describe('avanço tick a tick (pausado)', () => {
  it('na batalha normal, N ticks pelo passo a passo dão o mesmo estado que N avancar seguidos, e o render alcança o sim', () => {
    const ctx = criarContexto(dados);
    const a = novaRodada(ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 7);
    const b = novaRodada(ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 7);
    const n = nucleo();
    n.novaRodada(a, ctx);
    passoAPasso(1, a, ctx, n);
    expect(a.mundo.tick).toBe(1);
    passoAPasso(10, a, ctx, n);
    expect(a.mundo.tick).toBe(11);
    expect(n.relogio.tRender).toBeCloseTo(11 * DT, 12);
    for (let i = 0; i < 11; i++) avancar(b, ctx);
    expect(hashMundo(a.mundo)).toBe(hashMundo(b.mundo));
  });

  it('no replay, o passo a passo também confere o hash ao cruzar o checkpoint', () => {
    const { sessao, rodada, n } = abrir('duelo-pegasus-ldrago');
    avancarTicks(995, rodada, sessao.ctx, n, sessao);
    passoAPasso(10, rodada, sessao.ctx, n, sessao);
    expect(rodada.mundo.tick).toBe(1005);
    expect(sessao.texto(rodada)).toMatch(/tick 1000 · hash ok/);
  });
});
