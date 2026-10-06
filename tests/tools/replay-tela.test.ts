// claude---(replay-tela) D1 da revisão total: o replay gravado da rodada da tela reproduz a tela, hash a hash, desde o tick 0
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { nomeDoReplay, replayDaRodada } from '../../src/tools/visao/rodada-replay.ts';
import { montarMundoDoReplay, primeiraDivergencia, rodarReplay, type Replay } from '../../src/tools/replay.ts';
import { hashMundo, passo } from '../../src/sim/mundo.ts';

const dados = await carregarDadosNode();
const P = 'storm-pegasus-105rf', L = 'rock-leone-145wb';

/** A rodada pelo caminho da tela (criarContexto com a mesa do BB-10, preset Arcade, CPU com a Investida), um hash por tick. */
function rodadaDaTela(d: Dados, semente: number, ticks: number) {
  const ctx = criarContexto(d), r = novaRodada(ctx, P, L, semente, undefined, [], undefined, [true, true], true, { investida: true, cpu: true });
  const hashes: string[] = [];
  while (r.mundo.tick < ticks) { avancar(r, ctx); hashes.push(hashMundo(r.mundo)); }
  const replay = JSON.parse(JSON.stringify(replayDaRodada(r))) as Replay; // o que o arquivo guarda
  return { r, hashes, replay, saiu: r.fatos.some((f) => f.tipo === 'saiu') };
}

/** O replay montado como o `rodarReplay` (sem a tela), um hash por tick; os `dados` são os de data/, sem o ajuste da tela. */
function hashesDoReplay(rep: Replay, d: Dados): string[] {
  const m = montarMundoDoReplay(rep, d), h: string[] = [];
  while (m.tick < rep.ticks) { passo(m); h.push(hashMundo(m)); }
  return h;
}

describe('o replay da rodada da tela', () => {
  for (const semente of [19, 36]) {
    it(`semente ${semente}: mesa, golpes da CPU e a saída do estádio reproduzem a tela tick a tick, até o fim`, () => {
      const { r, hashes, replay, saiu } = rodadaDaTela(dados, semente, 4000);
      expect(saiu).toBe(true); // o bey sai do estádio e segue ativo na mesa (pós-rodada): o caso que congelava no replay
      expect(replay.comandos.some((c) => c.tipo === 'golpe')).toBe(true);
      expect(replay.versao).toBe(2);
      expect(replay.mesa).toBeDefined();
      expect(replay.ticks).toBe(4000);
      expect(replay.comandos.length).toBe(r.mundo.fila.length);
      const rep = hashesDoReplay(replay, dados);
      expect(rep.length).toBe(hashes.length);
      expect(rep.findIndex((h, i) => h !== hashes[i])).toBe(-1); // nenhum tick diverge
      expect(primeiraDivergencia(replay.hashes, rodarReplay(replay, dados))).toBeNull(); // e os hashes gravados batem no rodarReplay
      expect(replay.hashes.map((h) => h.tick)).toEqual([1000, 2000, 3000, 4000]);
    });
  }

  it('sem a mesa, o replay diverge já no primeiro hash (era o bug: a mesa não ia no formato)', () => {
    const { replay } = rodadaDaTela(dados, 19, 1000);
    const { mesa: _m, ...semMesa } = replay;
    expect(primeiraDivergencia(replay.hashes, rodarReplay(semMesa, dados))?.tick).toBe(1000);
  });

  it('um ajuste de UI (chave do tuning como o painel F faz) vai no replay: reproduz com os dados de data/, e sem ele diverge', () => {
    const chave = 'estadios.bb10.contato.metal.atrito';
    const mexido: Dados = { ...dados, tuning: { ...dados.tuning, [chave]: (dados.tuning[chave] ?? 0.04) * 1.5 } };
    const { hashes, replay } = rodadaDaTela(mexido, 19, 2000);
    expect(replay.tuning![chave]).toBe(mexido.tuning[chave]);
    expect(hashesDoReplay(replay, dados)).toEqual(hashes);
    const { tuning: _t, ...semTuning } = replay;
    expect(primeiraDivergencia(replay.hashes, rodarReplay(semTuning, dados))).not.toBeNull();
  });

  it('o nome do arquivo carrega par, semente e tick; sem múltiplo de 1000, só o hash do último tick', () => {
    const { replay } = rodadaDaTela(dados, 19, 500);
    expect(nomeDoReplay(replay)).toBe(`rodada-${P}-${L}-s19-t500.json`);
    expect(replay.hashes).toEqual([{ tick: 500, hash: expect.any(String) }]);
  });
});
