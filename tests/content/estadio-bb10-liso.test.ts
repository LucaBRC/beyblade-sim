// claude---(tigela-lisa) O BB-10 tigela lisa é o BB-10 de hoje com outro mapa de chão: bacia, crista, escala, contato e o tuning
// são os mesmos; o padrão do jogo (BB-10) e a faixa de estádios só ganham a entrada nova.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';

describe('estádio bb10-liso', async () => {
  const dados = await carregarDadosNode();
  const liso = dados.estadios.get('bb10-liso')!, hoje = dados.estadios.get('bb10')!;

  it('é o bb10 menos id, nome e mapa de alturas (bacia, crista, margem, escala e contato iguais)', () => {
    const { id, nome, alturas, ...resto } = liso;
    const { id: _i, nome: _n, alturas: _a, ...restoHoje } = hoje;
    expect(resto).toEqual(restoHoje);
    expect([id, nome, alturas]).toEqual(['bb10-liso', 'BB-10 tigela lisa', 'bb10-liso']);
    expect(liso.bacia).toBeDefined();
  });
  it('o tuning espelha todas as chaves estadios.bb10.* (crista e contato calibrado), com os mesmos valores', () => {
    const chaves = Object.keys(dados.tuning).filter((k) => k.startsWith('estadios.bb10.'));
    expect(chaves.length).toBeGreaterThanOrEqual(6);
    for (const k of chaves) expect(dados.tuning[k.replace('estadios.bb10.', 'estadios.bb10-liso.')]).toBe(dados.tuning[k]);
  });
  it('compila: mesma grade em mm do BB-10, e fora da tigela (r > 165 mm: parede e saídas) o chão é o do BB-10 a ≤ 5 µm', () => {
    const a = compilarEstadio('bb10', dados), b = compilarEstadio('bb10-liso', dados);
    expect([b.n, b.passo, b.origem]).toEqual([a.n, a.passo, a.origem]);
    let max = 0, dentro = 0;
    for (let i = 0; i < a.alturas.length; i++) {
      const r = Math.hypot(a.origem + (i % a.n) * a.passo, a.origem + Math.floor(i / a.n) * a.passo) * 1000;
      if (r > 165) max = Math.max(max, Math.abs(a.alturas[i]! - b.alturas[i]!)); else dentro = Math.max(dentro, Math.abs(a.alturas[i]! - b.alturas[i]!));
    }
    expect(max).toBeLessThanOrEqual(0.005 / 1000);
    expect(dentro).toBeGreaterThan(0.0001); // a tigela mudou (dezenas de µm a ~0,7 mm: as facetas do dump)
  });
});
