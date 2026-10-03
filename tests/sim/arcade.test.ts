// claude---(arcade-choque)
import { describe, it, expect } from 'vitest';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { criarMundo, enfileirar, passo, hashMundo } from '../../src/sim/mundo.ts';
import type { Mundo } from '../../src/sim/mundo.ts';
import { regrasArcade, SEM_ARCADE, type RegrasArcade } from '../../src/sim/arcade.ts';
import { limitarChoque } from '../../src/sim/arcade-contatos.ts';
import { eixo, giro } from '../../src/sim/corpo.ts';
import type { ContatoImpulso } from '../../src/sim/impulsos.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancada, comandosDeLancamento } from '../../src/tools/bancada/duelo.ts';
import { dot } from '../../src/core/vec3.ts';
import { specTeste } from './apoio.ts';

const dados = await carregarDadosNode();
const banc = criarBancada(dados);
const PAR = [banc.spec('storm-pegasus-105rf'), banc.spec('rock-leone-145wb')] as const;
const duelo = (arcade?: Partial<RegrasArcade>): Mundo => {
  const m = criarMundo({ chao: banc.chao, beys: PAR, semente: 1, materiais: banc.materiais, arena: banc.arena, ...(arcade ? { arcade } : {}) });
  for (const c of comandosDeLancamento(banc, PAR, 1)) enfileirar(m, c);
  return m;
};

describe('regras arcade: contrato', () => {
  it('padrão: nenhuma; validação de cada uma', () => {
    expect(regrasArcade()).toEqual(SEM_ARCADE);
    for (const f of [0, -1, Number.POSITIVE_INFINITY, Number.NaN]) expect(() => regrasArcade({ forcaChoque: f })).toThrow('forcaChoque');
    for (const g of [-0.1, 1.1, Number.NaN]) expect(() => regrasArcade({ giroPonta: g })).toThrow('giroPonta');
    for (const p of [-0.1, 1.1, Number.NaN]) expect(() => regrasArcade({ giroPancada: p })).toThrow('giroPancada');
    expect(regrasArcade({ giroPancada: 0 }).giroPancada).toBe(0);
  });

  it('limitarChoque: um orçamento F·dt, o mesmo objeto em todos os pontos do par; sem regra, nada', () => {
    const k = { normal: { x: 1, y: 0, z: 0 } } as unknown as ContatoImpulso;
    const lista = [k, k, k, k];
    limitarChoque(lista, 1, regrasArcade({ forcaChoque: 30 }), 1 / 2000);
    expect(lista[0]).toBe(k);
    expect(lista[1]!.tetoPar!.teto).toBeCloseTo(30 / 2000, 15);
    expect(lista[2]!.tetoPar).toBe(lista[1]!.tetoPar);
    const intacta = [k, k];
    limitarChoque(intacta, 0, SEM_ARCADE, 1 / 2000);
    expect(intacta[0]).toBe(k);
  });

  it('o hash: sem regras é o de sempre; com qualquer regra, outro', () => {
    const mundo = (arcade?: Partial<RegrasArcade>) => criarMundo({ chao: criarChaoPlano(), beys: [specTeste()], semente: 1, ...(arcade ? { arcade } : {}) });
    expect(hashMundo(mundo({}))).toBe(hashMundo(mundo()));
    for (const r of [{ forcaChoque: 40 }, { giroPonta: 0.5 }, { giroPancada: 0.5 }]) expect(hashMundo(mundo(r))).not.toBe(hashMundo(mundo()));
  });
});

describe('força do choque num duelo de verdade', () => {
  it('o impulso somado do par nunca passa de F·dt, chega nele, e o fato leva o impulso pedido', () => {
    const F = 30, m = duelo({ forcaChoque: F });
    let maior = 0, primeiro: { impulso: number; impulsoLivre?: number } | null = null;
    while (m.tick < 4000 && (m.tick === 0 || m.corpos.every((c) => c.ativo))) { // no tick 0 ainda não lançou
      const f = passo(m), u = m.ultimoPasso!;
      for (const p of u.coleta.pares) {
        let jn = 0;
        for (let k = p.inicio; k < p.fim; k++) jn += u.impulsos[k]!;
        maior = Math.max(maior, jn);
      }
      const k = f.find((x) => x.tipo === 'choque');
      if (k && k.tipo === 'choque' && !primeiro) primeiro = k;
    }
    expect(maior).toBeLessThanOrEqual(F * m.dt * (1 + 1e-9));
    expect(maior).toBeGreaterThan(F * m.dt * 0.999);
    expect(primeiro!.impulsoLivre).toBeGreaterThan(primeiro!.impulso);
  });

  it('o teto muda as velocidades, não só o número relatado: o 1º choque empurra bem menos', () => {
    const dv = (m: Mundo) => {
      while (m.tick < 6000) {
        const antes = m.corpos.map((c) => c.v);
        if (passo(m).some((x) => x.tipo === 'choque')) return Math.hypot(m.corpos[0]!.v.x - antes[0]!.x, m.corpos[0]!.v.z - antes[0]!.z);
      }
      throw new Error('sem choque');
    };
    expect(dv(duelo({ forcaChoque: 20 }))).toBeLessThan(dv(duelo()) / 2);
  });
});

describe('giro', () => {
  it('pancada 0: o 1º choque quase não tira giro; sem a regra, tira', () => {
    const perda = (arcade?: Partial<RegrasArcade>) => {
      const m = duelo(arcade);
      while (m.tick < 6000) {
        const s0 = m.corpos.map((c) => (c.ativo ? dot(c.L, eixo(c)) : 0));
        if (passo(m).some((x) => x.tipo === 'choque')) return Math.max(...m.corpos.map((c, i) => Math.abs(s0[i]!) - Math.abs(dot(c.L, eixo(c)))));
      }
      throw new Error('sem choque');
    };
    const fisica = perda(), semPerda = perda({ giroPancada: 0 });
    expect(fisica).toBeGreaterThan(0);
    expect(semPerda).toBeLessThan(fisica * 0.05);
  });

  it('ponta 0,5: sozinho, o bey gira mais depois de 2 s', () => {
    const solo = (arcade?: Partial<RegrasArcade>) => {
      const m = criarMundo({ chao: banc.chao, beys: [PAR[0]], semente: 1, materiais: banc.materiais, arena: banc.arena, ...(arcade ? { arcade } : {}) });
      enfileirar(m, comandosDeLancamento(banc, PAR, 1)[0]!);
      while (m.tick < 4000) passo(m);
      return Math.abs(giro(m.corpos[0]!));
    };
    expect(solo({ giroPonta: 0.5 })).toBeGreaterThan(solo());
  });
});
