// claude---(replays-familia)
// M5 da revisão total: os replays têm de PEGAR uma mudança de física. Antes, raioGiro ×10 em 20 dos 46 beys e o Arcade inteiro mudado
// passavam nos 7 replays. Aqui a mudança é feita em memória e o replay novo da família (ou o da tela) tem de divergir. Só os 2 primeiros
// hashes (2000 ticks): o raioGiro e o `arcade.giro.ponta` agem desde o primeiro tick, e o teste fica em segundos.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolver, type Dados } from '../../src/content/carregar.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { primeiraDivergencia, rodarReplay, type Replay } from '../../src/tools/replay.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { replayDaRodada } from '../../src/tools/visao/rodada-replay.ts';

const lerReplay = (nome: string): Replay => JSON.parse(readFileSync(fileURLToPath(new URL(`${nome}.json`, import.meta.url)), 'utf8')) as Replay;
const dados = await carregarDadosNode();
const TICKS = 2000;

/** `dados` com o raioGiro da ponta `id` multiplicado por `k` (em memória; o valor sai da faixa, como a mudança de dados que não se vê). */
function comRaioGiro(d: Dados, id: string, k: number): Dados {
  const ponta = d.tips.get(id)!;
  return {
    ...d,
    tips: new Map(d.tips).set(id, { ...ponta, raioGiro: { si: k * resolver(ponta.raioGiro, `tips.${id}.raioGiro`, d.tuning), fonte: ponta.raioGiro.fonte } })
  };
}

/** Os 2 primeiros hashes do replay rodado com `d`, contra os gravados: o tick da primeira divergência, ou null. */
function divergenciaNoInicio(rep: Replay, d: Dados): number | null {
  const obtido = rodarReplay({ ...rep, ticks: TICKS }, d);
  return primeiraDivergencia(rep.hashes.slice(0, TICKS / 1000), obtido)?.tick ?? null;
}

describe('os replays novos pegam uma mudança de física (M5)', () => {
  it('controle: sem mudar nada, os 2 primeiros hashes de cada replay solo batem', () => {
    for (const nome of ['familia-solo-bola-wd', 'familia-solo-afiada-s']) expect(divergenciaNoInicio(lerReplay(nome), dados)).toBeNull();
  });

  it('raioGiro x10 na ponta WD (bola) muda o replay solo da bola', () => {
    expect(divergenciaNoInicio(lerReplay('familia-solo-bola-wd'), comRaioGiro(dados, 'wd', 10))).toBe(1000);
  });

  it('raioGiro x10 na ponta S (afiada) muda o replay solo da afiada', () => {
    expect(divergenciaNoInicio(lerReplay('familia-solo-afiada-s'), comRaioGiro(dados, 's', 10))).toBe(1000);
  });

  it('o replay de uma família não nota o raioGiro de outra (a conferência é específica)', () => {
    expect(divergenciaNoInicio(lerReplay('familia-solo-afiada-s'), comRaioGiro(dados, 'wd', 10))).toBeNull();
  });

  it('arcade.giro.ponta 0,6 -> 0,2 muda o replay da rodada da tela (a rodada resolve o Arcade a cada partida)', () => {
    const rep = lerReplay('familia-rodada-arcade-tela');
    const [a, b] = rep.beys as [string, string];
    const rodar = (d: Dados): Replay => {
      const ctx = criarContexto(d), r = novaRodada(ctx, a, b, rep.semente, undefined, [], undefined, [true, true], true, { investida: true, cpu: true });
      while (r.mundo.tick < TICKS) avancar(r, ctx);
      return replayDaRodada(r)!;
    };
    const gravados = rep.hashes.slice(0, TICKS / 1000);
    expect(primeiraDivergencia(gravados, rodar(dados).hashes)).toBeNull(); // controle: a tela de hoje reproduz o gravado
    const mexido: Dados = { ...dados, tuning: { ...dados.tuning, 'arcade.giro.ponta': 0.2 } };
    expect(primeiraDivergencia(gravados, rodar(mexido).hashes)?.tick).toBe(1000);
    // e o contrário, que é o limite do formato: o replay GRAVADO leva o arcade resolvido no JSON, então o rodarReplay não nota a mudança
    expect(divergenciaNoInicio(rep, mexido)).toBeNull();
  });
});
