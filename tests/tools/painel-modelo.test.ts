// claude---(painel)
import { describe, it, expect } from 'vitest';
import { listarParametros } from '../../src/content/parametros.ts';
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

  it('88 controles: 46 com slider e 42 só leitura (beys 42/28, materiais 15/0, estádio 13/2, física 3/0, regras 3/3, VFX 9/9, arcade 3/0)', () => {
    expect(dados.erros).toEqual([]);
    expect(contarControles(pastas)).toEqual({ total: 88, ajustaveis: 46, somenteLeitura: 42 });
    const por_bloco = Object.fromEntries(pastas.map((p) => {
      const cs = p.grupos.flatMap((g) => g.controles);
      return [p.bloco, [cs.length, cs.filter((c) => c.somenteLeitura).length]];
    }));
    expect(por_bloco).toEqual({ beys: [42, 28], materiais: [15, 0], estadio: [13, 2], fisica: [3, 0], regras: [3, 3], vfx: [9, 9], arcade: [3, 0] });
  });

  it('só leitura = sem faixa (medida única, número cru); com faixa = slider com min < max', () => {
    for (const p of catalogo) {
      const c = por(p.chave);
      expect(c.somenteLeitura).toBe(p.faixa === null);
      if (c.faixa) expect(c.faixa.min).toBeLessThan(c.faixa.max);
    }
    expect(por('regras.pontosParaVencer').somenteLeitura).toBe(true);
    expect(por('estadios.bb10.escala').somenteLeitura).toBe(true);
    expect(por('estadios.bb10.crista.altura').somenteLeitura).toBe(false);
  });

  it('a unidade humana e a faixa batem com a coluna "Em unidade humana" do catálogo, parâmetro a parâmetro', () => {
    for (const p of catalogo) {
      const c = por(p.chave);
      if (humano(p) === '—') { expect(c.fator).toBe(1); continue; }
      const faixa = c.faixa ? ` [${fmt(c.faixa.min)}–${fmt(c.faixa.max)}]` : '';
      expect(`${fmt(c.valorHumano)} ${c.unidade}${faixa}`).toBe(humano(p));
    }
  });

  it('exemplos conhecidos: crista em mm, giro do lançador em rpm, massa em g', () => {
    expect(por('estadios.bb10.crista.altura')).toMatchObject({ unidade: 'mm', rotulo: 'altura (mm)' });
    expect(por('estadios.bb10.crista.altura').valorHumano).toBeCloseTo(2.12, 9);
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
    for (const c of controles) if (c.faixa) expect((c.faixa.max - c.faixa.min) / c.faixa.passo).toBeGreaterThanOrEqual(100);
  });

  it('agrupa pela chave sem o último trecho e mantém a ordem dos blocos do catálogo', () => {
    expect(pastas.map((p) => p.bloco)).toEqual(['beys', 'materiais', 'estadio', 'fisica', 'regras', 'vfx', 'arcade']);
    const crista = pastas.find((p) => p.bloco === 'estadio')!.grupos.find((g) => g.nome === 'estadios.bb10.crista')!;
    expect(crista.controles.map((c) => c.chave)).toEqual(['estadios.bb10.crista.altura', 'estadios.bb10.crista.largura', 'estadios.bb10.crista.raio']);
  });

  it('parâmetro sintético sem faixa vira só leitura (bloco desconhecido do teste não quebra)', () => {
    const p: Parametro = { chave: 'x.y', aliases: [], bloco: 'fisica', valor: 3, unidade: 'm', faixa: null, fonte: null, arquivo: 'data/x.ts', calibravel: false, tuning: false, usada: false };
    expect(montarPastas([p])[0]!.grupos[0]!.controles[0]).toMatchObject({ somenteLeitura: true, unidade: 'mm', valorHumano: 3000 });
  });
});
