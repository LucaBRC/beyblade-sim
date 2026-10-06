// claude---(controles-manuais) a Investida em fases na rodada ao vivo: toggle 0 = hash idêntico, fases no sim de verdade, determinismo e replay
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../src/content/atributos-rodada.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import type { Rodada } from '../../src/tools/visao/batalha.ts';
import { HASH_A_CADA, primeiraDivergencia, rodarReplay, type Replay } from '../../src/tools/replay.ts';
import { hashMundo } from '../../src/sim/mundo.ts';
import { lancamento } from '../../src/tools/bancada/lancamentos.ts'; // claude---(cenarios-explicitos)

const base = await carregarDadosNode();
const ligada = { ...base, tuning: { ...base.tuning, 'controles.investida.ligado': 1 } };
const P = 'storm-pegasus-105rf', L = 'rock-leone-145wb';
const ctxDe = (d: typeof base) => ({ ...criarContexto(d), mesa: null });
const arcadeDe = (d: typeof base) => arcadeDaRodada(d, compilarArcade(d), [P, L], [undefined, undefined]);

// claude---(cenarios-explicitos) `lento`: os dois lançamentos explícitos (estilo normal a 0,3 m/s, giro cheio, sem a perturbação da
// semente), para o cenário "a rodada segue viva até o golpe" não depender de onde a semente cai
function jogar(
  d: typeof base, semente: number, ticks: number, cpu: readonly [boolean, boolean] | undefined, pedidos: ReadonlyMap<number, 0 | 1> = new Map(), lento = false
) {
  const ctx = ctxDe(d), r: Rodada = novaRodada(ctx, P, L, semente, arcadeDe(d), [], undefined, cpu);
  if (lento) r.mundo.fila.forEach(
    (c, i) => {
      if (c.tipo === 'lancar') r.mundo.fila[i] = {
        ...c, params: { ...lancamento(r.specs[c.corpo]!, c.corpo as 0 | 1, 'normal', ctx.omegaLancador), velocidade: 0.3 }
      };
    }
  );
  const hashes: { tick: number; hash: string }[] = [], fases: (string | null)[] = [];
  while (r.mundo.tick < ticks) {
    const lado = pedidos.get(r.mundo.tick);
    if (lado !== undefined && r.controle) { r.controle.controles.barra[lado] = 1; r.controle.controles.pedir(lado, 'investida'); }
    avancar(r, ctx);
    fases.push(r.controle?.controles.ver().fase[0] ?? null);
    if (r.mundo.tick % HASH_A_CADA === 0 || r.mundo.tick === ticks) hashes.push({ tick: r.mundo.tick, hash: hashMundo(r.mundo) });
  }
  return { r, hashes, fases };
}

describe('toggle desligado: nada muda', () => {
  it('no padrão (Investida desligada) não há controlador, nem com a CPU pedida: o hash é o da rodada sem golpes', () => {
    const sem = jogar(base, 7, 4000, undefined), com = jogar(base, 7, 4000, [true, true]);
    expect(com.r.controle).toBeUndefined();
    expect(com.hashes).toEqual(sem.hashes);
  });
  it('Investida ligada, mas ninguém pede (CPU desligada): a rodada é a mesma, hash a hash', () => {
    const sem = jogar(base, 7, 6000, undefined), com = jogar(ligada, 7, 6000, [false, false]);
    expect(com.r.controle).toBeDefined();
    expect(com.hashes).toEqual(sem.hashes);
    expect(com.r.mundo.fila.every((c) => c.tipo === 'lancar')).toBe(true);
  });
  it('Investida ligada e a CPU do padrão (sem ?cpu=, controles.cpu.ligado = 0): a CPU não joga', () => {
    const ctx = ctxDe(ligada), r = novaRodada(ctx, P, L, 7, arcadeDe(ligada), [], undefined, [false, true], false);
    expect(r.controle!.controles.cpuDo(1)).toBe(false);
  });
});

describe('a Investida de verdade no sim', () => {
  const pedidos = new Map<number, 0 | 1>([[2500, 0]]);
  it('preparando → investindo → recuperando → livre; os comandos entram na fila com o tick; a recuperação vem acertando ou não', () => {
    // claude---(testes-padroes) padrão do dono 04-10-2026: com o contato exato da bola e o Atributos v3 a estocada da semente 11 erra o alvo
    // (a recuperação do erro, 1,1 s = 2200 ticks, vai de 4400 a 6600): 7000 ticks para o ciclo fechar em null (com o contato por plano,
    // modelo 0: acertava e fechava em 3916). A regra testada é a mesma: preparando → investindo → recuperando → livre
    // claude---(cenarios-explicitos) com a semente 11 sozinha, a calibração das pontas (raioGiro) acabava a rodada no tick 1120, antes do
    // pedido (2500), e a fase nunca saía de null. Com o lançamento lento explícito a rodada segue viva nas duas bases (medido: estocada
    // no 3000 nas duas; recuperação do erro no 4400 no master, acerto no 3037 em calibrar-pontas)
    const j = jogar(ligada, 11, 7000, [false, false], pedidos, true);
    const ordem = j.fases.filter((f, i) => f !== j.fases[i - 1]);
    expect(ordem.slice(0, 5)).toEqual([null, 'preparando', 'investindo', 'recuperando', null]);
    const golpes = j.r.mundo.fila.filter((c) => c.tipo === 'golpe');
    expect(golpes).toHaveLength(2); // a estocada e a recuperação
    expect(golpes[0]!.tick).toBe(2500 + 500);
    expect(j.r.mundo.fila.filter((c) => c.tipo === 'impulso')).toHaveLength(1);
  });
  it('mesma semente e mesmo pedido = mesmo hash e mesma fila; o replay reproduz', () => {
    const a = jogar(ligada, 11, 6500, [false, false], pedidos), b = jogar(ligada, 11, 6500, [false, false], pedidos);
    expect(a.hashes).toEqual(b.hashes);
    expect(a.r.mundo.fila).toEqual(b.r.mundo.fila);
    const replay: Replay = { beys: [P, L], estadio: 'bb10', semente: 11, comandos: a.r.mundo.fila, ticks: 6500, arcade: arcadeDe(ligada), hashes: a.hashes };
    expect(primeiraDivergencia(a.hashes, rodarReplay(JSON.parse(JSON.stringify(replay)) as Replay, ligada))).toBeNull();
  });
  it('a CPU × CPU com só a Investida: determinística pela semente', () => {
    const a = jogar(ligada, 21, 12000, [true, true]), b = jogar(ligada, 21, 12000, [true, true]);
    expect(a.r.mundo.fila.some((c) => c.tipo === 'golpe')).toBe(true);
    expect(a.r.mundo.fila).toEqual(b.r.mundo.fila);
    expect(a.hashes).toEqual(b.hashes);
  });
});
