// claude---(atributos-v4) passo 4, o T2 (spec balanceamento-v4.md §3.2 e §6): o coice por tipo f = clamp(1 + kE·(ρ − 1), 0,5, 1,8) e o rebote
// r = clamp(1 + kR·(D_j − 1)·s, 1, 1,5), no Δv horizontal, só no disparo e fora da abertura; a energia vai na medida (resumo.ts).
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { novoEstadoArcade } from '../../src/regras/arcade-jogo.ts';
import { coiceV4, fatorRebote, fatorTipo } from '../../src/regras/arcade-v4-coice.ts';
import { energiaRelativa, metricas } from '../../src/tools/diag/choque-v4/resumo.ts';
import { textoDe } from '../../src/tools/painel-arcade/textos.ts';
import type { AtributosCorpo, RegrasArcade } from '../../src/regras/arcade.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import type { Impacto } from '../../src/tools/diag/choque-v4/trabalhador.ts';

const dados = await carregarDadosNode();
const V4 = compilarArcade({ ...dados, tuning: { ...dados.tuning, 'arcade.atributos.modelo': 2 } }).regras;
const MED = { ataque: { atk: 1.297, def: 0.789 }, defesa: { atk: 0.832, def: 1.231 }, stamina: { atk: 0.904, def: 0.934 } }; // as medianas do §3.2

/** o corpo 0 vem a 0,5 m/s contra o 1 parado; depois do "solver", o 0 ficou a 0,2 e o 1 a 0,3 (o Δv que o T2 reescala) */
function cena(atrib: AtributosCorpo[], primeiro = 1, disparos: ReadonlySet<number> | null = new Set([1]), coiceGolpe0 = 1) {
  const corpo = (x: number, vx: number) => ({ ativo: true, p: { x, y: 0, z: 0 }, v: { x: vx, y: 0, z: 0 }, spec: { massa: 0.04 } });
  const cs = [corpo(0, 0.2), corpo(0.04, 0.3)] as unknown as Corpo[];
  const e = novoEstadoArcade(2), r: RegrasArcade = { ...V4, corpos: atrib };
  e.golpes.antes[0] = { x: 0.5, y: 0, z: 0 }; e.golpes.antes[1] = { x: 0, y: 0, z: 0 };
  e.choqueV4.primeiroPar[1] = primeiro;
  if (coiceGolpe0 !== 1) e.golpes.janelas[0] = { coice: coiceGolpe0, inicio: 0, fim: 100 } as never; // claude---(atributos-v4) (h)
  coiceV4(cs, r, e, disparos, 10, 50);
  return cs.map((c) => c.v.x);
}
const um = { atk: 1, def: 1, sta: 1 };

describe('T2: o coice por tipo e o rebote', () => {
  it('(a) com atributos iguais, nada muda (f = r = 1): o Δv é o do T1 sozinho, bit a bit', () => {
    expect(cena([um, um])).toEqual([0.2, 0.3]);
  });
  it('(b) A alto × D baixo empurra mais (f > 1); o contrário, menos', () => {
    expect(fatorTipo(1, 1.5, 0.8)).toBeGreaterThan(1);
    expect(fatorTipo(1, 0.8, 1.5)).toBeLessThan(1);
    expect(fatorTipo(10, 3, 0.1)).toBe(1.8); expect(fatorTipo(10, 0.1, 3)).toBe(0.5); // os presos
  });
  it('(c) o rebote só em quem vinha na direção do outro (c > 0) e só numa DEF > 1; só no disparo', () => {
    expect(fatorRebote(0.5, 1.231, 0.5, 0.5)).toBeCloseTo(1 + 0.5 * 0.231, 12);
    expect(fatorRebote(0.5, 1.231, -0.3, 0.5)).toBe(1);
    expect(fatorRebote(0.5, 0.8, 0.5, 0.5)).toBe(1);
    expect(fatorRebote(0.5, 1.231, 0.25, 0.5)).toBeCloseTo(1 + 0.5 * 0.231 * 0.5, 12); // s = c/vRef
    expect(cena([um, { atk: 1, def: 1.231, sta: 1 }], 1, null)).toEqual([0.2, 0.3]); // sem disparo: nada
  });
  it('(d) na abertura do par (o 1º impacto ainda não confirmado), f = r = 1', () => {
    expect(cena([MED.ataque, MED.defesa].map((a) => ({ ...a, sta: 1 })), 0)).toEqual([0.2, 0.3]);
  });
  it('(e) fora do disparo (a moagem) não reescala de novo', () => {
    expect(cena([MED.ataque, MED.defesa].map((a) => ({ ...a, sta: 1 })), 1, new Set())).toEqual([0.2, 0.3]);
  });
  it('a aplicação: ataque (0) bate na defesa (1); Δv × f·r em cada lado, com o kE 1 e o kR 0,5 do padrão', () => {
    const [a, d] = [MED.ataque, MED.defesa].map((x) => ({ ...x, sta: 1 }));
    const fA = fatorTipo(1, d!.atk, a!.def) * fatorRebote(0.5, d!.def, 0.5, 0.5), fD = fatorTipo(1, a!.atk, d!.def); // a defesa não vinha
    const [v0, v1] = cena([a!, d!]);
    expect(v0).toBeCloseTo(0.5 + fA * (0.2 - 0.5), 12);
    expect(v1).toBeCloseTo(fD * 0.3, 12);
  });
  it('(f) a tabela do §3.2 sai da função, com as notas medianas', () => {
    const f = (kE: number, de: keyof typeof MED, em: keyof typeof MED) => fatorTipo(kE, MED[de].atk, MED[em].def);
    expect(f(1, 'ataque', 'stamina')).toBeCloseTo(1.16, 2); expect(f(2, 'ataque', 'stamina')).toBeCloseTo(1.33, 2);
    expect(f(1, 'stamina', 'ataque')).toBeCloseTo(1.07, 2); expect(f(2, 'stamina', 'ataque')).toBeCloseTo(1.14, 2);
    expect(f(1, 'stamina', 'defesa')).toBeCloseTo(0.85, 2); expect(f(2, 'stamina', 'defesa')).toBeCloseTo(0.69, 2);
    expect(f(1, 'defesa', 'stamina')).toBeCloseTo(0.94, 2); expect(f(2, 'defesa', 'stamina')).toBeCloseTo(0.88, 2);
    expect(f(1, 'ataque', 'defesa')).toBeCloseTo(1.03, 2); expect(f(2, 'ataque', 'defesa')).toBeCloseTo(1.05, 2);
    expect(fatorRebote(0.5, MED.defesa.def, 1, 0.5)).toBeCloseTo(1.12, 2); expect(fatorRebote(1, MED.defesa.def, 1, 0.5)).toBeCloseTo(1.23, 2);
  });
  it('(g) a medida de energia do T2: o resumo dá o p50 e o p99 de E depois/antes do 1º tick', () => {
    const imp = (e: number): Impacto => ({ par: 0, semente: 1, t: 0, ma: 40, mb: 40, vAp: 0.4, j1: 0.02, jResto: 0, ticks: 1, dva: 0, dvb: 0,
      dv1a: 0, dv1b: 0, cortado: false, vDeAntes: true, eRazao: e });
    const k = metricas([imp(0.5), imp(0.8), imp(1.6)]);
    expect(k.energia[0]).toBe(0.8);
    expect(k.energia[1]).toBe(1.6);
  });
  it('(h) quem está numa janela de golpe com coice ≠ 1 fica sem o T2 (o golpe manda; o outro lado segue com o T2)', () => {
    const [a, d] = [MED.ataque, MED.defesa].map((x) => ({ ...x, sta: 1 }));
    const [v0, v1] = cena([a!, d!], 1, new Set([1]), 1.5);
    expect(v0).toBe(0.2); // sem f·r: o aplicarCoice do golpe reescala depois, sozinho
    expect(v1).toBeCloseTo(fatorTipo(1, a!.atk, d!.def) * 0.3, 12);
  });
  it('(i) a meta da energia é relativa (p99 com o T2 ÷ com kE = kR = 0), só com v_ap ≥ vmin e fora da abertura (2ª crítica da janela 2)', () => {
    const imp = (e: number, t = 1, vAp = 0.4): Impacto => ({ par: 0, semente: 1, t, ma: 40, mb: 40, vAp, j1: 0.02, jResto: 0, ticks: 1,
      dva: 0, dvb: 0, dv1a: 0, dv1b: 0, cortado: false, vDeAntes: true, eRazao: e });
    // o 1º impacto com v_ap ≥ vmin (t 0) é a abertura e sai; o lento (0,1 < vmin) sai: ficam o 3 e o 2
    expect(energiaRelativa([imp(99, 0), imp(3), imp(50, 2, 0.1)], [imp(7, 0), imp(2), imp(80, 2, 0.1)])).toBe(1.5);
  });
  it('(j) kE = kR = 0 compila (as faixas com o 0) e deixa o T2 neutro', () => {
    const t = { ...dados.tuning, 'arcade.atributos.modelo': 2, 'arcade.v4.coice.kE': 0, 'arcade.v4.coice.kR': 0 };
    expect(compilarArcade({ ...dados, tuning: t }).regras.v4?.coice).toEqual({ kE: 0, kR: 0 });
    expect(fatorTipo(0, 3, 0.1)).toBe(1); expect(fatorRebote(0, 3, 1, 0.5)).toBe(1);
  });
  it('compilação e hash: com o v4, o coice do v4 (kE 1, kR 0,5) entra com −28', () => {
    expect(V4.v4?.coice).toEqual({ kE: 1, kR: 0.5 });
  });
  it('a J distingue os dois vRef (Crivo, 07-10)', () => {
    const c = textoDe('arcade.v4.choque.vRef').nome, t = textoDe('arcade.v4.triangulo.vRef').nome;
    expect(c).not.toBe(t);
    expect(c).toMatch(/choque/); expect(t).toMatch(/triângulo/);
  });
});
