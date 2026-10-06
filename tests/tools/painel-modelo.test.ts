// claude---(painel)
import { describe, it, expect } from 'vitest';
import { BLOCOS, listarParametros } from '../../src/content/parametros.ts';
import type { Parametro } from '../../src/content/parametros.ts';
import { humano } from '../../src/tools/catalogo/gerar-catalogo.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { contarControles, fmt, montarPastas, passoDe, unidadeHumana } from '../../src/tools/painel/modelo.ts';
import type { Controle } from '../../src/tools/painel/modelo.ts';

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados);
const pastas = montarPastas(catalogo);
const controles = pastas.flatMap((p) => p.grupos.flatMap((g) => g.controles));
const por = (chave: string): Controle => controles.find((c) => c.chave === chave)!;

describe('montagem das pastas a partir do catálogo', () => {
  it('todo parâmetro do catálogo vira exatamente um controle (nada some, nada repete)', () => {
    expect(controles.length).toBe(catalogo.length);
    expect(new Set(controles.map((c) => c.chave)).size).toBe(catalogo.length);
  });

  it('conta: ajustáveis = parâmetros com faixa, só leitura = os outros; regras e VFX só leitura, materiais, física e arcade ajustáveis', () => {
    expect(dados.erros).toEqual([]);
    // faixa min = max (ângulo fixo do lab) não tem o que arrastar; claude---(configs-livres) salvo no arcade: ali o valor único abre em volta (faixa-ui.ts)
    const comFolga = (p: Parametro): boolean => p.faixa !== null && (p.faixa.max > p.faixa.min || p.bloco === 'arcade');
    const comFaixa = catalogo.filter(comFolga).length;
    expect(contarControles(pastas)).toEqual({ total: catalogo.length, ajustaveis: comFaixa, somenteLeitura: catalogo.length - comFaixa });
    expect(comFaixa).toBeGreaterThan(0);
    const leitura = (bloco: string): boolean[] => pastas.find((p) => p.bloco === bloco)!.grupos.flatMap((g) => g.controles.map((c) => c.somenteLeitura));
    expect(leitura('regras').every(Boolean)).toBe(true);
    expect(leitura('vfx').every(Boolean)).toBe(true);
    for (const b of ['materiais', 'fisica']) expect(leitura(b).some(Boolean)).toBe(false);
    // claude---(configs-livres) no arcade nada com faixa é só leitura: os valores congelados do grupo `atributos` (min = max) abrem em volta do valor
    const arcade = pastas.find((p) => p.bloco === 'arcade')!.grupos.flatMap((g) => g.controles);
    expect(arcade.filter((c) => c.somenteLeitura && catalogo.find((p) => p.chave === c.chave)!.faixa !== null)).toEqual([]);
    expect(arcade.some((c) => !c.somenteLeitura)).toBe(true);
    expect(leitura('beys').some(Boolean) && leitura('beys').some((x) => !x)).toBe(true); // massas medidas (leitura) e pontas (faixa)
  });

  it('só leitura = sem faixa (medida única, número cru); com faixa = slider com min < max', () => {
    for (const p of catalogo) {
      const c = por(p.chave);
      expect(c.somenteLeitura).toBe(p.faixa === null || (p.faixa.max <= p.faixa.min && p.bloco !== 'arcade')); // claude---(configs-livres)
      if (c.faixa) expect(c.faixa.uiMin).toBeLessThan(c.faixa.uiMax);
    }
    expect(por('regras.pontosParaVencer').somenteLeitura).toBe(true);
    expect(por('estadios.bb10.escala').somenteLeitura).toBe(true);
    expect(por('estadios.bb10.crista.altura').somenteLeitura).toBe(false);
  });

  it('a unidade humana e a faixa batem com a coluna "Em unidade humana" do catálogo, parâmetro a parâmetro', () => {
    for (const p of catalogo) {
      const c = por(p.chave);
      if (humano(p) === '—') { expect(c.fator).toBe(1); continue; }
      // a faixa de controle vem do modelo; a sem folga (min = max) não é slider, mas o catálogo a mostra igual
      const faixa = p.faixa ? ` [${fmt(c.faixa ? c.faixa.min : p.faixa.min * c.fator)}–${fmt(c.faixa ? c.faixa.max : p.faixa.max * c.fator)}]` : '';
      expect(`${fmt(c.valorHumano)} ${c.unidade}${faixa}`).toBe(humano(p));
    }
  });

  it('exemplos conhecidos: crista em mm, giro do lançador em rpm, massa em g', () => {
    expect(por('estadios.bb10.crista.altura')).toMatchObject({ unidade: 'mm', rotulo: 'altura (mm)' });
    // o valor efetivo em mm, qualquer que seja o tuning
    expect(por('estadios.bb10.crista.altura').valorHumano).toBeCloseTo(catalogo.find((p) => p.chave === 'estadios.bb10.crista.altura')!.valor * 1000, 9);
    expect(por('fisica.lancadorRpm')).toMatchObject({ unidade: 'rpm' });
    expect(por('fisica.lancadorRpm').faixa!.min).toBeCloseTo(4000, 6);
    expect(por('fisica.lancadorRpm').faixa!.max).toBeCloseTo(5500, 6);
    expect(controles.find((c) => c.chave.endsWith('.massa'))!.unidade).toBe('g');
    expect(unidadeHumana('1')).toEqual({ unidade: '', fator: 1 });
  });

  it('a dica traz chave, alias, fonte, origem e faixa', () => {
    const d = por('fisica.lancadorRpm').dica;
    expect(d).toContain('fisica.lancadorRpm = arcade.lancador.rpmMax');
    expect(d).toContain('fonte: wbo: tacômetro laser WBO');
    expect(d).toContain('origem: data/arcade.ts');
    expect(d).toContain('faixa: 4000 a 5500 rpm');
    expect(por('regras.pontosParaVencer').dica).toContain('sem fonte no dado');
  });

  it('o passo é uma potência de dez em torno de 1/1000 da faixa (e não explode com faixa vazia)', () => {
    expect(passoDe(6)).toBe(0.001);
    expect(passoDe(1500)).toBe(1);
    expect(passoDe(0)).toBe(0.001);
    for (const c of controles) if (c.faixa) expect((c.faixa.uiMax - c.faixa.uiMin) / c.faixa.passo).toBeGreaterThanOrEqual(100); // claude---(configs-livres)
  });

  it('agrupa pela chave sem o último trecho e mantém a ordem dos blocos do catálogo', () => {
    expect(pastas.map((p) => p.bloco)).toEqual(BLOCOS.filter((b) => catalogo.some((p) => p.bloco === b)));
    expect(pastas.slice(0, 3).map((p) => p.bloco)).toEqual(['beys', 'materiais', 'estadio']);
    const crista = pastas.find((p) => p.bloco === 'estadio')!.grupos.find((g) => g.nome === 'estadios.bb10.crista')!;
    expect(crista.controles.map((c) => c.chave)).toEqual(expect.arrayContaining(['estadios.bb10.crista.altura', 'estadios.bb10.crista.raio']));
    expect(crista.controles.every((c) => c.chave.startsWith('estadios.bb10.crista.'))).toBe(true);
  });

  it('parâmetro sintético sem faixa vira só leitura (bloco desconhecido do teste não quebra)', () => {
    const p: Parametro = {
      chave: 'x.y', aliases: [], bloco: 'fisica', valor: 3, unidade: 'm', faixa: null, fonte: null, arquivo: 'data/x.ts', calibravel: false, tuning: false,
      usada: false
    };
    expect(montarPastas([p])[0]!.grupos[0]!.controles[0]).toMatchObject({ somenteLeitura: true, unidade: 'mm', valorHumano: 3000 });
  });
});
