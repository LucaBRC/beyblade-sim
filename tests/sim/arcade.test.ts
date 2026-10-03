// claude---(arcade-choque)
import { describe, it, expect } from 'vitest';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { criarMundo, enfileirar, passo, hashMundo } from '../../src/sim/mundo.ts';
import { limitarChoque, regrasArcade, SEM_ARCADE } from '../../src/sim/arcade.ts';
import type { ContatoImpulso } from '../../src/sim/impulsos.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancada, comandosDeLancamento } from '../../src/tools/bancada/duelo.ts';
import { specTeste } from './apoio.ts';

describe('regras arcade (src/sim/arcade.ts)', () => {
  it('padrão: sem teto; força tem de ser > 0 e finita', () => {
    expect(regrasArcade()).toEqual(SEM_ARCADE);
    expect(regrasArcade({ forcaChoque: 40 }).forcaChoque).toBe(40);
    for (const f of [0, -1, Number.POSITIVE_INFINITY, Number.NaN]) expect(() => regrasArcade({ forcaChoque: f })).toThrow('forcaChoque');
  });

  it('limitarChoque divide F·dt igual pelos pontos do par e não mexe nos de antes; sem regras, nada', () => {
    const k = { normal: { x: 1, y: 0, z: 0 } } as unknown as ContatoImpulso;
    const lista = [k, k, k, k];
    limitarChoque(lista, 1, regrasArcade({ forcaChoque: 30 }), 1 / 2000);
    expect(lista[0]).toBe(k);
    for (const c of lista.slice(1)) expect(c.tetoNormal).toBeCloseTo(30 / 2000 / 3, 15);
    const intacta = [k, k];
    limitarChoque(intacta, 0, SEM_ARCADE, 1 / 2000);
    expect(intacta[0]).toBe(k);
  });

  it('o hash: sem regras é o de sempre; com regras, outro', () => {
    const mundo = (arcade?: { forcaChoque: number | null }) =>
      criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1, ...(arcade ? { arcade } : {}) });
    expect(hashMundo(mundo({ forcaChoque: null }))).toBe(hashMundo(mundo()));
    expect(hashMundo(mundo({ forcaChoque: 40 }))).not.toBe(hashMundo(mundo()));
  });

  it('num duelo de verdade, o impulso normal do par bey × bey nunca passa de F·dt, e o teto chega a agir', async () => {
    const dados = await carregarDadosNode();
    const banc = criarBancada(dados);
    const F = 30;
    const specs = [banc.spec('storm-pegasus-105rf'), banc.spec('rock-leone-145wb')] as const;
    const m = criarMundo({ chao: banc.chao, beys: specs, semente: 1, materiais: banc.materiais, arena: banc.arena, arcade: { forcaChoque: F } });
    for (const c of comandosDeLancamento(banc, specs, 1)) enfileirar(m, c);
    let maior = 0, ticksNoTeto = 0;
    while (m.tick < 4000 && (m.tick === 0 || m.corpos.every((c) => c.ativo))) { // no tick 0 ainda não lançou
      passo(m);
      const u = m.ultimoPasso!;
      for (const p of u.coleta.pares) {
        let jn = 0;
        for (let k = p.inicio; k < p.fim; k++) jn += u.impulsos[k]!;
        maior = Math.max(maior, jn);
        for (let k = p.inicio; k < p.fim; k++) if (u.impulsos[k]! >= (F * m.dt) / (p.fim - p.inicio) * 0.999) { ticksNoTeto++; break; }
      }
    }
    expect(maior).toBeLessThanOrEqual(F * m.dt * (1 + 1e-9));
    expect(maior, `maior ${maior}`).toBeGreaterThan(0);
    expect(ticksNoTeto).toBeGreaterThan(0);
  });
});
