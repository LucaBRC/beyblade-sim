// claude---(atributos-v4) o piso proporcional (chave arcade.v4.choque.piso, desligada; spec balanceamento-v4.md §3.1b, as 4 condições do Crivo):
// F = clamp(lei, fMin, fMax), sem o clamp em fRef; o vmin e o disparo ficam; a lei vale no par armado com v_ap < vmin e no desarmado sem F guardado.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { aplicarDano, novoEstadoArcade } from '../../src/regras/arcade-jogo.ts';
import { golpeDoParV4 } from '../../src/regras/arcade-v4-ligacao.ts';
import { forcaCandidata, forcaNatural, novoEstadoChoqueV4, PADRAO_CHOQUE_V4 } from '../../src/regras/arcade-v4-choque.ts';
import { numerosArcade } from '../../src/regras/arcade-numeros.ts';
import type { RegrasArcade } from '../../src/regras/arcade.ts';
import type { Corpo } from '../../src/sim/corpo.ts';

const dados = await carregarDadosNode();
const regras = (t: Record<string, number>): RegrasArcade => compilarArcade(
  { ...dados, tuning: { ...dados.tuning, 'arcade.atributos.modelo': 2, ...t } },
).regras;
const P = { ...PADRAO_CHOQUE_V4, piso: 1, fMin: 20 };
const M = 0.0438; // μ_red = 21,9 g = muRef: a lei dá 45·v/0,252
const lei = (v: number): number => (45 * v) / 0.252;
const DT = 0.0005;

describe('piso: a lei sem o clamp em fRef', () => {
  it('desligado (piso 0): o T1 de hoje, abaixo do vmin fRef e a lei presa em fRef', () => {
    expect(forcaCandidata(PADRAO_CHOQUE_V4, M, M, 0.1)).toBe(45);
    expect(forcaCandidata(PADRAO_CHOQUE_V4, 0.01, 0.01, 0.3)).toBe(45);
  });
  it('ligado: a lei também abaixo do vmin, presa em [fMin, fMax]', () => {
    expect(forcaCandidata(P, M, M, 0.2)).toBeCloseTo(lei(0.2), 10); // 35,7 N
    expect(forcaCandidata(P, M, M, 0.1)).toBe(20); // 17,9 N → fMin
    expect(forcaCandidata(P, M, M, 0)).toBe(20);
    expect(forcaCandidata(P, M, M, -0.3)).toBe(20); // afastando: a lei dá ≤ 0, o fMin segura
    // μ_red pequeno (15 g): a lei fica entre o fMin e o fRef (36,7 N); com 5 g ela cairia a 12 N, abaixo do fMin
    expect(forcaCandidata(P, 0.03, 0.03, 0.3)).toBeCloseTo((45 * (0.015 / 0.0219) * 0.3) / 0.252, 10);
    expect(forcaCandidata(P, 0.01, 0.01, 0.3)).toBe(20);
    expect(forcaCandidata(P, M, M, 2)).toBe(P.fMax);
  });
  it('a moagem: desarmado sem F guardado segue a lei do tick; com F guardado, o guardado', () => {
    const e = novoEstadoChoqueV4(2);
    expect(forcaNatural(P, e, 1, false, 30, false)).toBe(30);
    expect(forcaNatural(PADRAO_CHOQUE_V4, e, 1, false, 30, false)).toBe(45);
    e.forcaPar[1] = 60;
    expect(forcaNatural(P, e, 1, false, 30, false)).toBe(60);
  });
});

describe('piso: as faixas', () => {
  // claude---(atributos-v4) (Crivo, 07-10) com fMin > fRef a compilação lança, e o choqueV4 é resolvido sempre (o catálogo): cairia o jogo inteiro
  it('o topo da faixa do fMin não passa do fundo da faixa do fRef, e os extremos compilam no modelo 1 e no 2', () => {
    const c = dados.arcade!.v4!.choque;
    expect(c.fMin.max).toBeLessThanOrEqual(c.fRef.min);
    for (const modelo of [1, 2]) {
      const t = { 'arcade.atributos.modelo': modelo, 'arcade.v4.choque.fMin': c.fMin.max, 'arcade.v4.choque.fRef': c.fRef.min };
      expect(() => compilarArcade({ ...dados, tuning: { ...dados.tuning, ...t } })).not.toThrow();
    }
  });
});

describe('piso: o hash', () => {
  it('com a chave em 0, o hash do modelo 2 é o de hoje (o fMin não entra); com 1, [−26, fMin] no fim', () => {
    const hoje = numerosArcade(regras({}));
    expect(numerosArcade(regras({ 'arcade.v4.choque.fMin': 20 }))).toEqual(hoje); // dentro da faixa (5–30) e ≠ do padrão
    expect(numerosArcade(regras({ 'arcade.v4.choque.piso': 1, 'arcade.v4.choque.fMin': 30 }))).toEqual([...hoje, -26, 30]);
  });
  it('o padrão do tuning é desligado, com o fMin de 30 N (a segurança pela velocidade, ef730a19); o soPrimeiroTick saiu', () => {
    expect(dados.tuning['arcade.v4.choque.piso']).toBe(0);
    expect(dados.tuning['arcade.v4.choque.fMin']).toBe(30);
    expect('arcade.v4.choque.soPrimeiroTick' in dados.tuning).toBe(false);
    expect(regras({}).v4?.choque.piso).toBe(0);
  });
});

describe('piso: a cena (d), com a escolha da §3.1b', () => {
  const R = regras({ 'arcade.v4.choque.piso': 1, 'arcade.v4.choque.fMin': 20 });
  const cena = (v0: number): Corpo[] => {
    const corpo = (x: number, vx: number) => ({
      ativo: true, p: { x, y: 0, z: 0 }, v: { x: vx, y: 0, z: 0 }, L: { x: 0, y: 1, z: 0 }, q: { x: 0, y: 0, z: 0, w: 1 },
      spec: { massa: M, I1: 1e-5, I3: 1e-5 },
    });
    return [corpo(0, v0), corpo(0.04, 0)] as unknown as Corpo[];
  };
  const passo = (e: ReturnType<typeof novoEstadoArcade>, cs: Corpo[], jn: number): number => {
    const F = golpeDoParV4(R, e, cs, 0, 1, 100, DT, 1) * (R.forcaChoque as number);
    e.golpes.antes[0] = cs[0]!.v; e.golpes.antes[1] = cs[1]!.v;
    aplicarDano(cs, R, e, jn > 0 ? [{ i: 0, j: 1, inicio: 0, fim: 1 }] : [], [jn], 100, DT);
    return F;
  };
  const abrir = (e: ReturnType<typeof novoEstadoArcade>) => { passo(e, cena(0.5), 0.02); for (let t = 0; t < 6; t++) passo(e, cena(0.5), 0); };

  it('o choque lento armado (v_ap < vmin) tem o teto da lei e não guarda nada; o 2º tick (desarmado, sem F guardado) também, e não 45 N', () => {
    const e = novoEstadoArcade(2);
    abrir(e);
    expect(passo(e, cena(0.2), 0.02)).toBeCloseTo(lei(0.2), 10);
    expect(e.choqueV4.forcaPar[1]).toBe(0);
    expect(passo(e, cena(0.15), 0.02)).toBeCloseTo(lei(0.15), 10);
  });
  it('o contato encostado (v_ap ≈ 0) fica no fMin', () => {
    const e = novoEstadoArcade(2);
    abrir(e);
    for (let t = 0; t < 5; t++) expect(passo(e, cena(0), 0.01)).toBe(20);
  });
  it('a moagem depois de um disparo fica no F guardado (mesmo com a lei do tick abaixo)', () => {
    const e = novoEstadoArcade(2);
    abrir(e);
    const f = passo(e, cena(0.6), 0.02);
    expect(f).toBeCloseTo(lei(0.6), 10);
    for (let t = 0; t < 5; t++) expect(passo(e, cena(0.05), 0.01)).toBe(f);
  });
});
