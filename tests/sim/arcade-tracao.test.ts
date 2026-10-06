// claude---(arcade-feel)
import { describe, it, expect } from 'vitest';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { passo, hashMundo, inclinacao } from '../../src/sim/mundo.ts';
import { criarMundoDeJogo } from '../../src/regras/mundo.ts'; // claude---(a2-ganchos)
import { regrasArcade, SEM_ARCADE, type RegrasArcade } from '../../src/regras/arcade.ts';
import { tracionarPonta } from '../../src/regras/arcade-contatos.ts';
import { contatoDaPonta } from '../../src/sim/contato-chao.ts';
import { preparar } from '../../src/sim/preparar.ts';
import { criarCorpo, inercia } from '../../src/sim/corpo.ts';
import { v } from '../../src/core/vec3.ts';
import { specTeste } from './apoio.ts';

describe('tração da ponta: contrato e hash', () => {
  it('validação: > 0 e finita (ou null)', () => {
    expect(regrasArcade().tracaoPonta).toBeNull();
    for (const t of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) expect(() => regrasArcade({ tracaoPonta: t })).toThrow('tracaoPonta');
    expect(regrasArcade({ tracaoPonta: 1.5 }).tracaoPonta).toBe(1.5);
  });

  it('o hash: com tração é outro; sem, o da física pura', () => {
    const mundo = (arcade?: Partial<RegrasArcade>) => criarMundoDeJogo(
      { chao: criarChaoPlano(), beys: [specTeste()], semente: 1, ...(arcade ? { arcade } : {}) }
    );
    expect(hashMundo(mundo({ tracaoPonta: 1.5 }))).not.toBe(hashMundo(mundo()));
    expect(hashMundo(mundo({ tracaoPonta: null }))).toBe(hashMundo(mundo()));
  });
});

describe('tração da ponta: onde entra', () => {
  it('só o F̂ do atrito de translação da ponta escala; o raio de giro e o μ ficam', () => {
    const c = criarCorpo(specTeste({ ponta: { forma: 'flat', raio: 0.002 } }));
    c.p = v(0, 0.02 - 1e-6, 0);
    c.v = v(0.3, 0, 0);
    c.L = inercia(c, v(0, -500, 0));
    c.ativo = true;
    const k = contatoDaPonta(c, criarChaoPlano())!;
    expect(tracionarPonta(k, SEM_ARCADE)).toBe(k);
    const p1 = preparar(k, 1 / 2000), p2 = preparar(tracionarPonta(k, regrasArcade({ tracaoPonta: 1.5 })), 1 / 2000);
    expect(p2.fator).toBeCloseTo(p1.fator * 1.5, 14);
    expect(p2.raioGiro).toBe(p1.raioGiro);
    expect(p2.k.atrito).toBe(p1.k.atrito);
  });
});

describe('tração da ponta num deslize', () => {
  // Ponta plana em pé girando bem mais rápido do que desliza: o F̂ de Contensou é ~v/(|ω|·a), um arrasto viscoso que a
  // tração multiplica. Por isso a tração freia o deslize; ela não acelera o bey em pé (medida no relatório da trilha).
  it('a ponta agarra mais: com 1,5, o deslize lateral cai mais rápido', () => {
    const vh = (tracaoPonta: number) => {
      const m = criarMundoDeJogo({ chao: criarChaoPlano(), beys: [specTeste({ ponta: { forma: 'flat', raio: 0.002 } })], semente: 1, arcade: { tracaoPonta } });
      const c = m.corpos[0]!;
      c.p = v(0, c.spec.l, 0);
      c.v = v(0.3, 0, 0);
      c.L = inercia(c, v(0, -500, 0));
      c.ativo = true;
      // 20 ms: o atrito na ponta, abaixo do centro de massa, inclina o bey de teste (I1 pequeno); depois de ~3° a ponta
      // toca pela borda e quica, e a conta deixa de ser a do bey em pé. A pré-condição é conferida aqui.
      while (m.tick < 40) passo(m);
      expect(inclinacao(c)).toBeLessThan((3 * Math.PI) / 180);
      return Math.hypot(c.v.x, c.v.z);
    };
    const queda1 = 0.3 - vh(1), queda15 = 0.3 - vh(1.5);
    expect(queda1).toBeGreaterThan(0);
    expect(queda15).toBeGreaterThan(queda1 * 1.3);
  });
});
