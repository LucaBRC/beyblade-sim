// claude---(controles-manuais) os golpes manuais na rodada ao vivo (batalha.ts + tools/controles): determinismo, replay, CPU e modo Arcade
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade, ARCADE_NEUTRO } from '../../src/content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../src/content/atributos-rodada.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import type { Rodada } from '../../src/tools/visao/batalha.ts';
import { HASH_A_CADA, primeiraDivergencia, rodarReplay, type Replay } from '../../src/tools/replay.ts';
import { hashMundo } from '../../src/sim/mundo.ts';
import type { Comando, NomeGolpe } from '../../src/sim/comandos.ts';

// claude---(gameplay-v2) os golpes são toggles desligados por padrão; aqui os três ligados, para exercitar o caminho ao vivo
const base = await carregarDadosNode();
const dados = { ...base, tuning: { ...base.tuning, 'controles.investida.ligado': 1, 'controles.bloqueio.ligado': 1, 'controles.desvio.ligado': 1 } };
const P = 'storm-pegasus-105rf', L = 'flame-libra-t125es';
// sem a mesa da pós-rodada: o replay não a monta (o hash do mundo vê a mesa), então só assim os dois comparam
const ctx = { ...criarContexto(dados), mesa: null };
const arcade = arcadeDaRodada(dados, compilarArcade(dados), [P, L], [undefined, undefined]);

type Roteiro = ReadonlyMap<number, readonly [0 | 1, NomeGolpe]>;
interface Jogo { readonly r: Rodada; readonly hashes: { tick: number; hash: string }[]; readonly golpes: Comando[] }

/** Joga `ticks` ticks pelo caminho da visão (`avancar`); `roteiro`: tick → o golpe que o jogador pede nele. */
function jogar(semente: number, ticks: number, cpu: readonly [boolean, boolean], roteiro: Roteiro = new Map(), preparar?: (r: Rodada) => void): Jogo {
  const r = novaRodada(ctx, P, L, semente, arcade, [], undefined, cpu);
  preparar?.(r);
  const hashes: { tick: number; hash: string }[] = [];
  while (r.mundo.tick < ticks) {
    const pedido = roteiro.get(r.mundo.tick);
    if (pedido) r.controle!.controles.pedir(pedido[0], pedido[1]);
    avancar(r, ctx);
    if (r.mundo.tick % HASH_A_CADA === 0 || r.mundo.tick === ticks) hashes.push({ tick: r.mundo.tick, hash: hashMundo(r.mundo) });
  }
  return { r, hashes, golpes: r.mundo.fila.filter((c) => c.tipo !== 'lancar') };
}
const distancia = (r: Rodada): number => { const [a, b] = r.mundo.corpos; return Math.hypot(a!.p.x - b!.p.x, a!.p.z - b!.p.z); };

describe('golpes na rodada ao vivo', () => {
  // a barra inicial é 0,5 e enche 0,2/s (e +0,11 por batida): o Desvio de um lado e o Bloqueio do outro
  const roteiro: Roteiro = new Map([[3000, [0, 'desvio']], [3200, [1, 'bloqueio']]]);

  it('o mesmo roteiro e a mesma semente dão o mesmo hash e a mesma lista de comandos; golpe entra com o tick, no replay', () => {
    const a = jogar(11, 7000, [false, false], roteiro), b = jogar(11, 7000, [false, false], roteiro);
    expect(a.hashes).toEqual(b.hashes);
    expect(a.golpes).toEqual(b.golpes);
    expect(
      a.golpes.filter((c) => c.tipo === 'golpe').map((c) => [c.tick, c.corpo, (c as { golpe: string }).golpe])
    ).toEqual([[3000, 0, 'desvio'], [3200, 1, 'bloqueio']]);
  });

  it('o replay com golpes reproduz o hash da rodada ao vivo (a fila do mundo é o replay)', () => {
    const jogo = jogar(11, 7000, [false, false], roteiro);
    const replay: Replay = { beys: [P, L], estadio: 'bb10', semente: 11, comandos: jogo.r.mundo.fila, ticks: 7000, arcade, hashes: jogo.hashes };
    // a ordem importa: o JSON do arquivo de replay é o que o disco guarda
    const doDisco = JSON.parse(JSON.stringify(replay)) as Replay;
    expect(primeiraDivergencia(jogo.hashes, rodarReplay(doDisco, dados))).toBeNull();
    // sem os golpes é outra rodada (o hash vê o estado deles)
    const semGolpes = { ...doDisco, comandos: doDisco.comandos.filter((c) => c.tipo === 'lancar') };
    expect(primeiraDivergencia(jogo.hashes, rodarReplay(semGolpes, dados))).not.toBeNull();
  });

  it('a Investida aproxima os beys', () => {
    const livre = jogar(11, 5800, [false, false]);
    const investida = jogar(11, 5800, [false, false], new Map([[5200, [0, 'investida']]]));
    expect(distancia(investida.r)).toBeLessThan(distancia(livre.r));
  });

  it('a barra limita os golpes: sem energia nada sai; o golpe gasta a barra e o próximo espera', () => {
    const cedo = jogar(11, 400, [false, false], new Map([[100, [0, 'investida']]]), (r) => { r.controle!.controles.barra[0] = 0.3; });
    expect(cedo.golpes).toEqual([]);
    expect(cedo.r.controle!.controles.ver().recusa).toMatchObject({ lado: 0, golpe: 'investida', motivo: 'sem energia' });
    const dois = jogar(11, 800, [false, false], new Map([[100, [0, 'investida']], [300, [0, 'investida']]]), (r) => { r.controle!.controles.barra[0] = 1; });
    // claude---(controles-manuais) a estocada sai depois da preparação (0,25 s = 500 ticks); o 2º pedido, no meio dela, é recusado
    expect(dois.golpes.filter((c) => c.tipo === 'golpe' && c.golpe === 'investida').map((c) => c.tick)).toEqual([600]);
    expect(dois.r.controle!.controles.ver().recusa).toMatchObject({ tick: 300, motivo: 'golpe em curso' });
  });
});

describe('CPU × CPU', () => {
  it('é determinística pela semente: mesma semente, mesmos golpes e hash; outra semente, outro jogo', () => {
    const a = jogar(21, 12000, [true, true]), b = jogar(21, 12000, [true, true]), c = jogar(22, 30000, [true, true]);
    expect(a.golpes.length).toBeGreaterThan(0);
    expect(a.golpes).toEqual(b.golpes);
    expect(a.hashes).toEqual(b.hashes);
    expect(c.hashes).not.toEqual(a.hashes);
  });
  it('a CPU nunca muda atributo: os corpos e as regras da rodada são os mesmos com ou sem ela', () => {
    const com = jogar(21, 100, [true, true]).r, sem = novaRodada(ctx, P, L, 21, arcade, []);
    expect(com.mundo.arcade).toEqual(sem.mundo.arcade);
    expect(com.specs).toEqual(sem.specs);
    expect(sem.controle).toBeUndefined(); // sem o argumento da CPU, a rodada não tem golpes (bancada, testes)
  });
  it('o replay de uma rodada CPU × CPU reproduz', () => {
    const jogo = jogar(21, 12000, [true, true]);
    const replay: Replay = { beys: [P, L], estadio: 'bb10', semente: 21, comandos: jogo.r.mundo.fila, ticks: 12000, arcade, hashes: jogo.hashes };
    expect(primeiraDivergencia(jogo.hashes, rodarReplay(replay, dados))).toBeNull();
  });
});

describe('só no modo Arcade', () => {
  it('sem as regras de dano (física pura / Realista) não há controlador, e o mundo recusa o comando de golpe', () => {
    const r = novaRodada(ctx, P, L, 1, ARCADE_NEUTRO, [], undefined, [false, true]);
    expect(r.controle).toBeUndefined();
    expect(r.mundo.fila.every((c) => c.tipo === 'lancar')).toBe(true);
  });
});
