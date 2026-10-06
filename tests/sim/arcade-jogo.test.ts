// claude---(arcade-regras) as regras do modo Arcade por tick (arcade-jogo.ts) e a aceitação do dono
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade, ARCADE_NEUTRO } from '../../src/content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../src/content/atributos-rodada.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { numerosArcade, regrasArcade, SEM_ARCADE, perdaPassiva } from '../../src/regras/arcade.ts';
import { fatorRampa, PERTO } from '../../src/regras/arcade-jogo.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { enfileirar, hashMundo, passo, DT } from '../../src/sim/mundo.ts';
import { criarMundoDeJogo } from '../../src/regras/mundo.ts'; // claude---(a2-ganchos)
import { choqueControlado } from './arcade-dano-cena.ts';

// claude---(testes-padroes) padrão do dono 04-10-2026: o Atributos v3 (notas 0–10) é o padrão; este arquivo confere a escala antiga de 0–2, então fixa o modelo
// 0
const padrao = await carregarDadosNode();
const dados: typeof padrao = { ...padrao, tuning: { ...padrao.tuning, 'arcade.atributos.modelo': 0 } };
const P = 'storm-pegasus-105rf', L = 'flame-libra-t125es';
const base = compilarArcade(dados);
const pl = arcadeDaRodada(dados, base, [P, L]);

describe('modo Arcade: contrato (arcade.ts)', () => {
  it('padrão null, valida faixa, e sem regras nada entra no hash', () => {
    expect(regrasArcade()).toEqual(SEM_ARCADE);
    expect(numerosArcade(SEM_ARCADE)).toEqual([]);
    for (const [k, x] of [['hp', 0], ['danoEscala', -1], ['atracao', Number.NaN], ['danoTeto', 1.5], ['danoRampa', -1]] as const) {
      expect(() => regrasArcade({ [k]: x })).toThrow(k);
    }
    expect(() => regrasArcade({ corpos: [{ atk: 1, def: 0, sta: 1 }] })).toThrow('atributos');
    expect(numerosArcade(regrasArcade({ corpos: [{ atk: 1.5, def: 0.7, sta: 1.2 }] }))).toEqual([-1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 1.5, 0.7, 1.2]);
  });

  it('perda passiva = 1/(hp·STA) por corpo; 1 sem as regras', () => {
    expect(perdaPassiva(SEM_ARCADE, 0)).toBe(1);
    expect(perdaPassiva(regrasArcade({ hp: 2, corpos: [{ atk: 1, def: 1, sta: 1.25 }] }), 0)).toBe(0.4);
  });

  it('rampa: smoothstep de 0 a 1; sem rampa, 1', () => {
    expect(fatorRampa(1.25, 0)).toBe(0);
    expect(fatorRampa(1.25, 0.625)).toBe(0.5);
    expect(fatorRampa(1.25, 2)).toBe(1);
    expect(fatorRampa(null, 0)).toBe(1);
  });
});

describe('modo Arcade: atração', () => {
  const noAr = (F: number | null) => {
    const spec = compilarBey(P, dados);
    const m = criarMundoDeJogo({ chao: criarChaoPlano(), beys: [spec, spec], semente: 1, arcade: { atracao: F } });
    const lanc = { z: 0, inclinacao: 0, direcao: 0, velocidade: 0, omega: 500, alturaQueda: 0.05, fase: 0 };
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...lanc, x: -0.1 } });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 1, params: { ...lanc, x: 0.1 } });
    passo(m);
    return { m, dv: (F ?? 0) * DT / spec.massa };
  };
  it('puxa um para o outro com Δv = F·dt/m, horizontal; sem atração, nada', () => {
    const { m, dv } = noAr(0.03);
    expect(m.corpos[0]!.v.x).toBeCloseTo(dv, 15);
    expect(m.corpos[1]!.v.x).toBeCloseTo(-dv, 15);
    expect(m.corpos[0]!.v.z).toBe(0);
    expect(noAr(null).m.corpos[0]!.v.x).toBe(0);
  });
  it('cai a zero abaixo de PERTO (encostados, decide o contato)', () => expect(PERTO).toBeLessThan(0.1));
});

describe('modo Arcade: dano assimétrico no choque', () => {
  it('neutro: as regras novas em null são a física de antes, bit a bit', () => {
    const hash = (a: typeof ARCADE_NEUTRO) => {
      const m = criarMundoDeJogo({ chao: criarChaoPlano(), beys: [compilarBey(P, dados), compilarBey(L, dados)], semente: 1, arcade: a.regras });
      for (const [i, x] of [[0, -0.04], [1, 0.025]] as const) enfileirar(
        m, { tick: 0, tipo: 'lancar', corpo: i, params: { x, z: 0, inclinacao: 0, direcao: 0, velocidade: i ? 0 : 1, omega: 500, alturaQueda: 0, fase: 0 } }
      );
      for (let t = 0; t < 400; t++) passo(m);
      return hashMundo(m);
    };
    expect(hash({ ...base, regras: { ...base.regras, hp: null, danoEscala: null, danoTeto: null, danoRampa: null, atracao: null, corpos: null } }))
      // claude---(firmeza-eixo) amortecimento
      .toBe(
        hash(
          {
            ...base,
            regras: {
              ...SEM_ARCADE, forcaChoque: base.regras.forcaChoque, giroPonta: base.regras.giroPonta, giroPancada: base.regras.giroPancada,
              firmeza: base.regras.firmeza, amortecimento: base.regras.amortecimento, tracaoPonta: base.regras.tracaoPonta
            }
          }
        )
      );
  });

  it('rampa: o 1º choque não tira giro extra', () => {
    const semDano = choqueControlado(dados, P, L, { ...pl, regras: { ...pl.regras, danoEscala: null } });
    const comRampa = choqueControlado(dados, P, L, { ...pl, regras: { ...pl.regras, danoRampa: 1.25 } });
    expect(comRampa.alvo).toBeCloseTo(semDano.alvo, 0); // os 34–118 ticks do choque são < 6% da rampa: extra ≤ ~1 rad/s
  });

  it('teto: o extra numa sequência não passa de danoTeto × giro de lançamento', () => {
    const semDano = choqueControlado(dados, P, L, { ...pl, regras: { ...pl.regras, danoEscala: null } }, 0.6);
    const enorme = choqueControlado(dados, P, L, { ...pl, regras: { ...pl.regras, danoEscala: 1e6, danoRampa: 0, danoTeto: 0.1 } }, 0.6);
    expect(enorme.alvo - semDano.alvo).toBeLessThan(0.1 * 500 + 25); // + a diferença física de bater com menos giro
  });

  // A aceitação do dono (spec 2026-10-03-modo-arcade-design.md): Storm Pegasus (ataque) batendo em Flame Libra (stamina),
  // o Libra perde ≥ 2× o ω que o Pegasus perde no mesmo choque. Com os números de data/ (rampa vencida), em 3 velocidades.
  for (const vel of [0.3, 0.6, 1]) {
    it(`aceitação: Pegasus a ${vel} m/s no Libra, o Libra perde ≥ 2× (números de data/)`, () => {
      const r = choqueControlado(dados, P, L, { ...pl, regras: { ...pl.regras, danoRampa: 0 } }, vel);
      expect(r.atacante).toBeGreaterThan(0);
      expect(r.alvo).toBeGreaterThanOrEqual(2 * r.atacante);
    });
  }
});
