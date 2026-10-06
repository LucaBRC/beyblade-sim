// claude---(vfx)
// Do fato ao efeito, sem tela: o núcleo lê `Rodada.ultimos` (fatos reais do sim, montados à mão aqui) e só
// dispara no relógio do render. Poeira só com deslizamento (ou batida forte); faísca de atrito só metal × metal;
// ring-out pede hitstop; o impacto de teste funciona até pausado.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto, novaRodada, CADA_CONTATO } from '../../src/tools/visao/batalha.ts';
import type { Choque } from '../../src/tools/visao/batalha.ts';
import type { Fato } from '../../src/sim/comandos.ts';
import { DT } from '../../src/sim/mundo.ts';
import { limiaresDe } from '../../src/tools/visao/vfx/niveis.ts';
import { NucleoVfx } from '../../src/tools/visao/vfx/nucleo.ts';

const dados = await carregarDadosNode();
const ctx = criarContexto(dados);
const lim = limiaresDe(dados.vfx!);
const v = (x: number, y: number, z: number) => ({ x, y, z });

function pronto() {
  const rodada = novaRodada(ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 3);
  const nucleo = new NucleoVfx(lim, [0xe0504a, 0x5a8dee], CADA_CONTATO * DT);
  nucleo.hitstopLigado = true; // claude---(sem-hitstop) estes testes conferem o mecanismo, que fica desligado por padrão
  nucleo.novaRodada(rodada, ctx);
  return { rodada, nucleo };
}
const contato = (
  par: 'ponta-chao' | 'roda-chao' | 'bey-bey', forca: number, deslizamento: number,
  materiais: readonly ['metal' | 'plastico' | 'borracha', 'metal' | 'plastico' | 'borracha'], tick = 1
): Fato => ({
  // claude---(crista-normal) tocado
  tick, tipo: 'contato', a: 0, b: par === 'bey-bey' ? 1 : -1, par, ponto: v(0, 0.01, 0), tocado: v(0, 0.01, 0), normal: v(0, 1, 0), forca, deslizamento,
  giroRelativo: 0, materiais,
});
/** Entrega os fatos como se fossem do tick 1 e roda um quadro do render com o sim já adiante. */
function rodar(fatos: Fato[], choques: Choque[] = []) {
  const { rodada, nucleo } = pronto();
  rodada.ultimos = fatos;
  nucleo.aoTick(rodada, choques);
  nucleo.quadro(1 / 60, 1, 0.01);
  return nucleo;
}

describe('núcleo: do fato ao efeito', () => {
  it('ponta de plástico deslizando levanta poeira contínua (a quantidade cresce com o tempo); no apoio parado, nada', () => {
    const dez = (desliz: number) => Array.from({ length: 10 }, () => contato('ponta-chao', 0.4, desliz, ['plastico', 'plastico']));
    const vinte = [...dez(lim.deslizamentoMinimo * 4), ...dez(lim.deslizamentoMinimo * 4)];
    const com10 = rodar(dez(lim.deslizamentoMinimo * 4)).camadas.fumacas.n, com20 = rodar(vinte).camadas.fumacas.n;
    expect(com10).toBeGreaterThanOrEqual(3);
    expect(com20).toBeGreaterThan(com10);
    expect(rodar(dez(0)).camadas.fumacas.n).toBe(0);
  });
  it('batida forte da roda no estádio (≥ forte) vira efeito mesmo sem deslizar, e metal solta faísca', () => {
    const n = rodar([contato('roda-chao', lim.forcaEstadio.fortissimo * 1.1, 0, ['metal', 'plastico'])]);
    expect(n.camadas.faiscas.n).toBeGreaterThan(0);
    expect(rodar([contato('roda-chao', lim.forcaEstadio.leve * 1.1, 0, ['metal', 'plastico'])]).camadas.faiscas.n).toBe(0);
  });
  it('atrito bey × bey: só metal × metal deslizando solta faísca', () => {
    const forca = (lim.impulsoBeyBey.fortissimo / DT) * 1.2;
    expect(rodar([contato('bey-bey', forca, 2, ['metal', 'metal'])]).camadas.faiscas.n).toBeGreaterThan(0);
    expect(rodar([contato('bey-bey', forca, 2, ['plastico', 'plastico'])]).camadas.faiscas.n).toBe(0);
    expect(rodar([contato('bey-bey', forca, 0, ['metal', 'metal'])]).camadas.faiscas.n).toBe(0);
  });
  it('choque fortíssimo metal × metal: faíscas, flash, anéis e hitstop no relógio do render; o contato do mesmo tick não duplica', () => {
    const choque: Choque = {
      ponto: v(0, 0.01, 0), normal: v(1, 0, 0), tick: 1, impulso: lim.impulsoBeyBey.fortissimo * 1.05, materiais: ['metal', 'metal'], a: 0, b: 1
    };
    const so = rodar([], [choque]);
    const dup = rodar([contato('bey-bey', (lim.impulsoBeyBey.fortissimo / DT) * 2, 2, ['metal', 'metal'])], [choque]);
    expect(so.camadas.faiscas.n).toBeGreaterThan(50);
    expect(so.camadas.brilhos.n).toBe(1);
    // claude---(vfx-gemini) fortíssimo: 1 anel na normal + onda dupla no piso
    expect(so.camadas.aneis.n).toBe(3);
    expect(so.hitstops).toBe(1);
    expect(so.relogio.congelado).toBeGreaterThan(0);
    expect(dup.camadas.faiscas.n).toBe(so.camadas.faiscas.n);
  });
  it('o evento só dispara quando o render chega no tick dele', () => {
    const { rodada, nucleo } = pronto();
    rodada.ultimos = [{ tick: 200, tipo: 'saiu', corpo: 1, saida: 0 }];
    nucleo.aoTick(rodada, []);
    nucleo.quadro(1 / 60, 1, 0.1); // tick 200 = 0,1 s
    expect(nucleo.camadas.brilhos.n).toBe(0);
    nucleo.quadro(1 / 60, 1, 0.1);
    nucleo.quadro(1 / 60, 1, 0.1);
    nucleo.quadro(1 / 60, 1, 0.1);
    expect(nucleo.relogio.tRender).toBeCloseTo(0.1, 9);
    expect(nucleo.camadas.brilhos.n).toBe(1);
    expect(nucleo.hitstops).toBe(1);
  });
  it('impacto de teste dispara pausado (escala 0) e respeita o nível', () => {
    const { nucleo } = pronto();
    nucleo.testeImpacto(4, 0, 0.01, 0);
    nucleo.quadro(1 / 60, 0, 0);
    expect(nucleo.camadas.faiscas.n).toBeGreaterThan(50);
    const { nucleo: leve } = pronto();
    leve.testeImpacto(1, 0, 0.01, 0);
    leve.quadro(1 / 60, 0, 0);
    expect(leve.camadas.faiscas.n).toBeLessThan(nucleo.camadas.faiscas.n);
  });
});
