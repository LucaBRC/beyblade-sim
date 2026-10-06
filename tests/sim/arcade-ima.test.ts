// claude---(ima-centro) o ímã do centro (src/regras/arcade-ima.ts): a força aponta para o centro, é zero no meio e cresce na borda
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { compilarArena } from '../../src/content/compilar-arena.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { numerosArcade, regrasArcade, SEM_ARCADE, type ImaCentro } from '../../src/regras/arcade.ts';
import { aceleracaoDoIma } from '../../src/regras/arcade-ima.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { enfileirar, hashMundo, passo, DT } from '../../src/sim/mundo.ts';
import { criarMundoDeJogo } from '../../src/regras/mundo.ts'; // claude---(a2-ganchos)

// claude---(testes-padroes) padrão do dono 04-10-2026: o Atributos v3 (notas 0–10) é o padrão; este arquivo confere a escala antiga de 0–2, então fixa o modelo
// 0
const padrao = await carregarDadosNode();
const dados: typeof padrao = { ...padrao, tuning: { ...padrao.tuning, 'arcade.atributos.modelo': 0 } };
const arena = compilarArena('bb10', dados);
const R = arena.raioFora;
const ima: ImaCentro = { aceleracao: 8, inicio: 0.6, vReferencia: 1 };
const regras = regrasArcade({ imaCentro: ima });
const spec = compilarBey('storm-pegasus-105rf', dados);
const acel = (x: number, z: number, vx = 0, vz = 0, a = arena) => aceleracaoDoIma(regras, a, x, z, vx, vz);

describe('ímã do centro: a forma', () => {
  it('zero no meio e até o início; k na parede; k·s² entre os dois', () => {
    expect(acel(0, 0)).toBe(0);
    expect(acel(0.3 * R, 0)).toBe(0);
    expect(acel(0.6 * R, 0)).toBe(0);
    expect(acel(R, 0)).toBeCloseTo(8, 12);
    const s = (0.8 - 0.6) / (1 - 0.6);
    expect(acel(0.8 * R, 0)).toBeCloseTo(8 * s * s, 12);
  });
  it('cresce monotonicamente com o raio (sem mexer na velocidade)', () => {
    const rs = [0.5, 0.65, 0.7, 0.8, 0.9, 1].map((f) => acel(f * R, 0));
    for (let i = 1; i < rs.length; i++) expect(rs[i]!).toBeGreaterThanOrEqual(rs[i - 1]!);
    expect(rs[1]!).toBeGreaterThan(0);
  });
  it('só a velocidade tangencial conta: v_t = vReferencia dobra, a radial não muda nada', () => {
    const r = 0.8 * R, sem = acel(r, 0);
    expect(acel(r, 0, 0, 1)).toBeCloseTo(2 * sem, 12); // girando em volta (z), v_t = 1 m/s
    expect(acel(r, 0, 3, 0)).toBeCloseTo(sem, 12); // subindo a parede (x), v_t = 0
    expect(acel(0, r, 1, 0)).toBeCloseTo(2 * sem, 12); // o mesmo em outro ângulo: depende só do raio e do v_t
    expect(acel(0.4 * R, 0, 0, 5)).toBe(0); // no meio, nem correndo
  });
  it('sem ímã ou sem arena, zero', () => {
    expect(aceleracaoDoIma(SEM_ARCADE, arena, R, 0, 0, 1)).toBe(0);
    expect(acel(R, 0, 0, 1, null as never)).toBe(0);
  });
  it('valida os números', () => {
    for (
      const mau of [{ ...ima, aceleracao: -1 }, { ...ima, inicio: 1 }, { ...ima, inicio: -0.1 }, { ...ima, vReferencia: 0 }, { ...ima, aceleracao: Number.NaN }]
    ) {
      expect(() => regrasArcade({ imaCentro: mau })).toThrow(/imaCentro/);
    }
  });
});

describe('ímã do centro: no passo do sim', () => {
  const lanc = { z: 0, inclinacao: 0, direcao: 0, velocidade: 0, omega: 500, alturaQueda: 0.05, fase: 0 };
  const um = (x: number, z: number, vel: number, com: boolean, direcao = 0) => {
    const m = criarMundoDeJogo({ chao: criarChaoPlano(), beys: [spec], semente: 1, arena, arcade: com ? { imaCentro: ima } : {} });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...lanc, x, z, velocidade: vel, direcao } });
    passo(m);
    return m.corpos[0]!.v;
  };
  it('puxa para o centro, horizontal, com Δv = a·dt (a massa some); o meio fica igual', () => {
    const r = 0.8 * R, a = acel(r, 0);
    const [on, off] = [um(r, 0, 0, true), um(r, 0, 0, false)];
    expect(on.x - off.x).toBeCloseTo(-a * DT, 15);
    expect(on.y).toBe(off.y);
    expect(on.z).toBe(off.z);
    const c = [um(0.2 * R, 0, 0, true), um(0.2 * R, 0, 0, false)];
    expect(c[0]).toEqual(c[1]);
    const lado = [um(0, -r, 0, true), um(0, -r, 0, false)]; // do lado de −z o puxão é para +z
    expect(lado[0]!.z - lado[1]!.z).toBeCloseTo(a * DT, 15);
  });
  it('quem corre em volta é puxado mais (mesmo raio)', () => {
    const r = 0.85 * R;
    // direção ⊥ ao raio: v_t = 1,5 m/s;
    const [parado, correndo] = [um(r, 0, 0, true).x - um(r, 0, 0, false).x, um(r, 0, 1.5, true, Math.PI / 2).x - um(r, 0, 1.5, false, Math.PI / 2).x]
    expect(Math.abs(correndo)).toBeGreaterThan(Math.abs(parado));
  });
  it('determinismo: o mesmo mundo dá o mesmo hash; ímã ligado e desligado dão hashes diferentes', () => {
    const rodar = (com: boolean) => {
      const m = criarMundoDeJogo({ chao: criarChaoPlano(), beys: [spec], semente: 3, arena, arcade: { forcaChoque: 45, ...(com ? { imaCentro: ima } : {}) } });
      enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...lanc, x: 0.7 * R, velocidade: 1.2, direcao: 1.2, alturaQueda: 0 } });
      for (let t = 0; t < 600; t++) passo(m);
      return hashMundo(m);
    };
    expect(rodar(true)).toBe(rodar(true));
    expect(rodar(true)).not.toBe(rodar(false));
  });
});

describe('ímã do centro: desligado é o jogo de antes', () => {
  it('o toggle do tuning é 0: nada nas regras; o hash só muda com o ímã ligado', () => {
    expect(dados.tuning['arcade.imaCentro.ligado']).toBe(0);
    expect(compilarArcade(dados).regras.imaCentro).toBeNull();
    const base = compilarArcade(dados).regras;
    const ligado = compilarArcade({ ...dados, tuning: { ...dados.tuning, 'arcade.imaCentro.ligado': 1 } }).regras;
    expect(ligado.imaCentro).not.toBeNull();
    expect(numerosArcade({ ...base, imaCentro: null })).toEqual(numerosArcade(base));
    expect(numerosArcade(ligado).slice(0, numerosArcade(base).length)).toEqual(numerosArcade(base));
    expect(numerosArcade(ligado).slice(numerosArcade(base).length)).toEqual(
      [-4, ligado.imaCentro!.aceleracao, ligado.imaCentro!.inicio, ligado.imaCentro!.vReferencia]
    );
    expect(numerosArcade(SEM_ARCADE)).toEqual([]);
  });
});
