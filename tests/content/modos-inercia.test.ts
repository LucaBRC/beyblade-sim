// claude---(modos-malhas) A roda num modo que só gira (em x ou no eixo) ou desloca o frame tem o mesmo I3 por massa da pose de fábrica: girar em torno
// de x (x, y, z) → (x, −y, −z) ou do eixo y, ou transladar em y, preserva o r² = x² + z² de cada ponto. Então yy/V (inerciaPorDensidade.yy / volume)
// do modo fica a até 0,5% do de fábrica; mais que isso é artefato da malha (a união do frame com o core apagava a sobreposição e 3% do I3 do Diablo UB,
// crítica da Lâmina de 07-10-2026), não física do modo.
import { describe, expect, it } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

/** geometria do modo → geometria da roda na pose de fábrica (todos os modos de hoje com `geometriaDaRoda` são só giro ou translação do frame) */
const DE_FABRICA: Readonly<Record<string, string>> = {
  'mw-kreis-ataque': 'mw-kreis',
  'mw-flash-ataque': 'mw-flash',
  'mw-phantom-ataque': 'mw-phantom',
  'mw-duo-ataque': 'mw-duo',
  'mw-death-defesa': 'mw-death',
  'mw-omega-barrage': 'mw-omega',
  'mw-fusion-defesa': 'mw-fusion',
  'mw-fang-counter': 'mw-fang',
  'mw-diablo-ub': 'mw-diablo',
};

/** Exceção declarada, com o Δ medido: a roda de fábrica vem de OUTRA malha. O mw-phantom sai do dump (MW_Phantom) e o mw-phantom-ataque do STL do
 *  dono; entre as poses do próprio STL do dono (acervo/modelagem/fisica/phantom-orion-b-d/mw-phantom--metal-e-pc × --ataque--) o yy/V muda −0,02%.
 *  Trocar o mw-phantom de fábrica pelo STL do dono muda o padrão (hash e replays): decisão do maestro. */
const OUTRA_MALHA: Readonly<Record<string, readonly [number, number]>> = { 'mw-phantom-ataque': [-0.025, -0.022] };

describe('modos que só giram ou deslocam o frame: o I3 por massa é o de fábrica', () => {
  it('todo geometriaDaRoda dos beys está na tabela', async () => {
    const dados = await carregarDadosNode();
    const usados = new Set([...dados.beys.values()].flatMap((b) => (b.modos ?? []).flatMap((m) => m.geometriaDaRoda ?? [])));
    expect([...usados].sort()).toEqual(Object.keys(DE_FABRICA).sort());
  });

  it.each(Object.entries(DE_FABRICA))('%s: yy/V a até 0,5% do de %s', async (modo, fabrica) => {
    const dados = await carregarDadosNode();
    const porMassa = (id: string): number => { const g = dados.geometrias.get(id)!; return g.inerciaPorDensidade.yy / g.volume; };
    const delta = porMassa(modo) / porMassa(fabrica) - 1;
    const faixa = OUTRA_MALHA[modo];
    if (faixa) {
      expect(delta).toBeGreaterThan(faixa[0]);
      expect(delta).toBeLessThan(faixa[1]);
    } else expect(Math.abs(delta)).toBeLessThanOrEqual(0.005);
  });
});
