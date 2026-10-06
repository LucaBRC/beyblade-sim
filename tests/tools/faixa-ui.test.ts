// claude---(configs-livres)
// A faixa editável do F1 e da J (min − 2·span ... max + 2·span, piso em 0 se a faixa medida não tem negativo), o campo numérico livre e o modo
// opt-in do resolver (a batalha usa valor fora da faixa medida; testes e calibrar seguem estritos).
import { afterEach, describe, expect, it } from 'vitest';
import { foraDaFaixaPermitido, permitirForaDaFaixa, resolver } from '../../src/content/carregar.ts';
import { faixa, fonte } from '../../src/content/autoria.ts';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { faixaUi, limitarSi, siDaTela } from '../../src/tools/painel/faixa-ui.ts';
import { mesclarSalvos } from '../../src/tools/painel/ajustes-salvos.ts';
import { controleDe, montarPastas } from '../../src/tools/painel/modelo.ts';
import { EstadoJanela } from '../../src/tools/painel-arcade/estado-janela.ts';
import { botoesArcade } from '../../src/tools/painel-arcade/modelo.ts';

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados);
afterEach(() => permitirForaDaFaixa(false));

describe('faixaUi', () => {
  it('min − 2·span até max + 2·span, com piso em 0 quando a faixa medida não tem negativo', () => {
    const kg = faixaUi({ chave: 'x', unidade: 'kg' }, 0.02, 0.03); // 0,02 − 0,02 = 0
    expect(kg.min).toBeCloseTo(0, 12); expect(kg.max).toBeCloseTo(0.05, 12);
    expect(faixaUi({ chave: 'x', unidade: 'N' }, 40, 80)).toEqual({ min: 0, max: 160 }); // 40 − 80 < 0: piso
    expect(faixaUi({ chave: 'x', unidade: '1' }, 10, 12)).toEqual({ min: 6, max: 16 });
    expect(faixaUi({ chave: 'x', unidade: 'm' }, -1, 1)).toEqual({ min: -5, max: 5 }); // pode ser negativo: sem piso
  });
  it('interruptor e seletor ficam na faixa do dado; valor único do arcade abre em volta', () => {
    expect(faixaUi({ chave: 'fisica.cristaSegura', unidade: '0/1' }, 0, 1)).toEqual({ min: 0, max: 1 });
    expect(faixaUi({ chave: 'arcade.cenario.escolha', unidade: '0 a 7' }, 0, 7)).toEqual({ min: 0, max: 7 });
    expect(faixaUi({ chave: 'controles.cpu.nivel', unidade: '1' }, 0, 3)).toEqual({ min: 0, max: 3 });
    expect(faixaUi({ chave: 'arcade.atributos.escalaAtk', unidade: '1' }, 5, 5)).toEqual({ min: 0, max: 10 });
  });
  it('siDaTela: pontas exatas da faixa medida, piso em 0, sem teto; seletor preso', () => {
    const c = controleDe(catalogo.find((p) => p.chave === 'fisica.lancadorRpm')!);
    const f = c.faixa!;
    expect(siDaTela(f, f.min)).toBe(f.minSi);
    expect(siDaTela(f, f.max)).toBe(f.maxSi);
    expect(siDaTela(f, f.max * 10)).toBeCloseTo(f.maxSi * 10, 9); // fora do slider, vale
    expect(siDaTela(f, -50)).toBe(0); // o lançador não tem valor negativo
    const sel = controleDe(catalogo.find((p) => p.chave === 'fisica.cristaSegura')!).faixa!;
    expect(siDaTela(sel, 7)).toBe(1);
    expect(limitarSi(sel, -3)).toBe(0);
  });
});

describe('o catálogo no F1 e na J', () => {
  it('todo controle ajustável alcança a faixa medida inteira e o F1 mostra o valor único do arcade', () => {
    const controles = montarPastas(catalogo).flatMap((p) => p.grupos.flatMap((g) => g.controles)).filter((c) => c.faixa);
    for (const c of controles) {
      expect(c.faixa!.uiMin, c.chave).toBeLessThanOrEqual(c.faixa!.min);
      expect(c.faixa!.uiMax, c.chave).toBeGreaterThanOrEqual(c.faixa!.max);
    }
    const unico = controles.find((c) => c.chave === 'arcade.atributos.escalaAtk')!;
    expect(unico.faixa!.uiMax).toBeGreaterThan(unico.faixa!.uiMin);
    for (const c of controles.filter((x) => x.faixa!.min >= 0)) expect(c.faixa!.uiMin, c.chave).toBeGreaterThanOrEqual(0);
  });
  it('a J: nenhum slider sem folga, e o slider alcança além do medido; estado aceita o valor largo e prende o negativo', () => {
    const botoes = botoesArcade(catalogo);
    expect(botoes.every((s) => s.max > s.min)).toBe(true);
    const s = botoes.find((b) => b.chave === 'arcade.choque.forca')!;
    expect(s.uiMax).toBeGreaterThan(s.max);
    const e = new EstadoJanela(botoes, { arcade: {}, realista: {}, pura: {} });
    expect(e.mudar(s.chave, s.maxSi * 2)[0]).toMatchObject({ tipo: 'mudar', valor: s.maxSi * 2 });
    expect(e.mudar(s.chave, -5)[0]).toMatchObject({ valor: 0 });
  });
});

describe('modo livre do resolver (opt-in)', () => {
  const f = fonte('estimativa', 'teste');
  it('estrito por padrão; livre só depois de permitirForaDaFaixa(true)', () => {
    expect(foraDaFaixaPermitido()).toBe(false);
    expect(() => resolver(faixa(0.2, 0.6, f), 'k', { k: 0.7 })).toThrow('fora da faixa');
    permitirForaDaFaixa(true);
    expect(resolver(faixa(0.2, 0.6, f), 'k', { k: 0.7 })).toBe(0.7);
  });
  it('ajustes salvos fora da faixa medida: ignorados no estrito; aplicados (dentro da faixa editável) no livre', () => {
    const p = catalogo.find((x) => x.chave === 'arcade.choque.forca')!;
    const ui = faixaUi(p, p.faixa!.min, p.faixa!.max);
    const fora = p.faixa!.max + (ui.max - p.faixa!.max) / 2;
    const salvo = { valores: { 'arcade.choque.forca': fora } };
    expect(mesclarSalvos(dados, salvo).aplicadas).toEqual([]);
    permitirForaDaFaixa(true);
    const r = mesclarSalvos(dados, salvo);
    expect(r.aplicadas).toEqual(['arcade.choque.forca']);
    expect(r.fora).toEqual(['arcade.choque.forca']);
    expect(mesclarSalvos(dados, { valores: { 'arcade.choque.forca': ui.max * 3 } }).aplicadas).toEqual([]); // além da faixa editável: ignorado
  });
});
