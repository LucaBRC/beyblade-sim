// claude---(arcade-feel)
import { describe, it, expect } from 'vitest';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { enfileirar, passo, hashMundo, inclinacao } from '../../src/sim/mundo.ts';
import { criarMundoDeJogo } from '../../src/regras/mundo.ts'; // claude---(a2-ganchos)
import { regrasArcade, type RegrasArcade } from '../../src/regras/arcade.ts';
import { firmar, OMEGA_REF, senLimite } from '../../src/regras/arcade-estabilidade.ts'; // claude---(firmeza-cone)
import { criarCorpo, inercia } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { fromAxisAngle, rotate } from '../../src/core/quat.ts';
import { len, scale, v } from '../../src/core/vec3.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancada, comandosDeLancamento } from '../../src/tools/bancada/duelo.ts';
import { lancamento } from '../../src/tools/bancada/lancamentos.ts'; // claude---(cenarios-explicitos)
import { specTeste } from './apoio.ts';

const DT = 1 / 2000;
const anguloL = (c: Corpo): number => Math.acos(Math.abs(c.L.y) / len(c.L));

/** Corpo inclinado `graus` em torno de x, girando `omega` rad/s em torno do próprio eixo (sinal = sentido). */
function inclinado(graus: number, omega: number): Corpo {
  const c = criarCorpo(specTeste({ ponta: { forma: 'flat' } })); // claude---(firmeza-eixo) o cone é da ponta plana
  c.q = fromAxisAngle(v(1, 0, 0), (graus * Math.PI) / 180);
  c.L = inercia(c, scale(rotate(c.q, v(0, 1, 0)), omega));
  c.ativo = true;
  return c;
}

describe('firmeza: contrato e hash', () => {
  it('validação: ≥ 0 e finita (ou null)', () => {
    expect(regrasArcade().firmeza).toBeNull();
    for (const f of [-0.1, Number.NaN, Number.POSITIVE_INFINITY]) expect(() => regrasArcade({ firmeza: f })).toThrow('firmeza');
    expect(regrasArcade({ firmeza: 0 }).firmeza).toBe(0);
  });

  it('o hash: com firmeza é outro; sem, o da física pura', () => {
    const mundo = (arcade?: Partial<RegrasArcade>) => criarMundoDeJogo(
      { chao: criarChaoPlano(), beys: [specTeste()], semente: 1, ...(arcade ? { arcade } : {}) }
    );
    expect(hashMundo(mundo({ firmeza: 2 }))).not.toBe(hashMundo(mundo()));
    expect(hashMundo(mundo({ firmeza: null }))).toBe(hashMundo(mundo()));
  });
});

describe('firmeza: o gancho num corpo', () => {
  // claude---(firmeza-cone) a firmeza puxa só o excesso, até o cone natural da ponta (θ* + 3°), não até a vertical
  it('giro alto, os dois sentidos: L vai para a borda do cone (θ* + 3°), sem virar, e |L| fica', () => {
    for (const omega of [600, -600]) {
      const c = inclinado(20, omega), n0 = len(c.L), sinal = Math.sign(c.L.y), lim = Math.asin(senLimite(c));
      for (let i = 0; i < 4000; i++) {
        firmar(c, 2, DT);
        expect(Math.abs(len(c.L) - n0)).toBeLessThan(n0 * 1e-12);
      }
      expect(Math.sign(c.L.y)).toBe(sinal);
      expect(anguloL(c)).toBeGreaterThan(lim - 1e-9); // nunca passa para dentro do cone
      expect(anguloL(c) - lim).toBeLessThan(((20 * Math.PI) / 180 - lim) * 0.05); // 2 s a 2/s: sobra ~e^(−4) do excesso
    }
  });

  // claude---(firmeza-eixo) ponta de esfera não tem cone (sobe até 0° sozinha): a firmeza não age nela
  it('ponta de esfera (bola, afiada): sem limite, a firmeza não mexe', () => {
    for (const forma of ['bola', 'afiada'] as const) {
      const c = criarCorpo(specTeste({ ponta: { forma } }));
      expect(senLimite(c)).toBe(1);
      c.q = fromAxisAngle(v(1, 0, 0), (20 * Math.PI) / 180);
      c.L = inercia(c, scale(rotate(c.q, v(0, 1, 0)), 600));
      const L0 = { ...c.L };
      for (let i = 0; i < 200; i++) firmar(c, 6, DT);
      expect(c.L).toEqual(L0);
    }
  });

  it('dentro do cone natural: não mexe (bit a bit)', () => {
    const c = inclinado(1, 600), L0 = { ...c.L };
    for (let i = 0; i < 2000; i++) firmar(c, 6, DT);
    expect(c.L).toEqual(L0);
  });

  it('giro baixo (5% de ω_ref): quase não age', () => {
    const c = inclinado(10, 0.05 * OMEGA_REF);
    for (let i = 0; i < 2000; i++) firmar(c, 2, DT);
    expect(anguloL(c)).toBeGreaterThan((9 * Math.PI) / 180);
  });
});

const banc = criarBancada(await carregarDadosNode());
describe('firmeza no BB-10', () => {
  it('bey sozinho, os dois sentidos: aos 1 s fica mais em pé com firmeza (sem passar para dentro do cone)', () => {
    for (const id of ['storm-pegasus-105rf', 'meteo-l-drago-lw105lf']) {
      const spec = banc.spec(id);
      const solo = (arcade?: Partial<RegrasArcade>) => {
        const m = criarMundoDeJogo({ chao: banc.chao, beys: [spec], semente: 1, materiais: banc.materiais, arena: banc.arena, ...(arcade ? { arcade } : {}) });
        // claude---(cenarios-explicitos) lançamento explícito (estilo inclinado, 25°, sem a perturbação da semente): o cenário
        // "bey que cambaleia" não pode depender de onde a semente cai. Com a perturbação da semente 1, a calibração das pontas
        // (ar 1) deixava o L-Drago a 3,0° aos 1 s e a pré-condição de > 4° caía; aqui a física fica em 16–19° nas duas bases
        enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: lancamento(spec, 0, 'inclinado', banc.omegaLancador) });
        while (m.tick < 2000) passo(m);
        return inclinacao(m.corpos[0]!);
      };
      const fisica = solo(), firme = solo({ firmeza: 3 });
      expect(fisica).toBeGreaterThan((4 * Math.PI) / 180);
      expect(firme).toBeLessThan(fisica); // claude---(firmeza-cone) agora só tira o excesso acima do cone
    }
  });

  it('sem firmeza, o passo é o da física pura bit a bit', () => {
    const spec = banc.spec('rock-leone-145wb');
    const hash = (arcade?: Partial<RegrasArcade>) => {
      const m = criarMundoDeJogo({ chao: banc.chao, beys: [spec], semente: 1, materiais: banc.materiais, arena: banc.arena, ...(arcade ? { arcade } : {}) });
      enfileirar(m, comandosDeLancamento(banc, [spec, spec], 1)[0]!);
      while (m.tick < 600) passo(m);
      return hashMundo(m);
    };
    expect(hash({ firmeza: null })).toBe(hash());
  });
});
