// claude---(estadio-arena)
// Bolsos do arena consertados por geometria: a soleira e a meia-largura do gerador são o meio das faixas de
// data/estadios/arena.ts (BOLSOS_ARENA), e o mapa gerado (decodificado, depois do desfoque) mostra as duas.
import { describe, it, expect } from 'vitest';
import { PERFIL_ARENA as P, gerarAlturasArena, GRADE_ARENA as G, perfilTigela } from '../../pipeline/alturas-arena.ts';
import { BOLSOS_ARENA } from '../../data/estadios/arena.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArena } from '../../src/content/compilar-arena.ts';

const meio = (f: { min: number; max: number }): number => (f.min + f.max) / 2;
const { alturas } = gerarAlturasArena();
/** altura do mapa gerado (mm), bilinear, em (r, ângulo) */
function h(r: number, ang: number): number {
  const fx = r * Math.cos(ang) - G.origem, fz = r * Math.sin(ang) - G.origem;
  const ix = Math.floor(fx), iz = Math.floor(fz), tx = fx - ix, tz = fz - iz;
  const a = (i: number, k: number): number => alturas[k * G.n + i]!;
  return a(ix, iz) * (1 - tx) * (1 - tz) + a(ix + 1, iz) * tx * (1 - tz) + a(ix, iz + 1) * (1 - tx) * tz + a(ix + 1, iz + 1) * tx * tz;
}
const BOLSO = Math.PI / 4;

describe('arena: soleira e largura dos bolsos', () => {
  it('o gerador usa o meio das faixas do dado: soleira 5 mm, meia-largura 0,15 rad', () => {
    expect(P.soleira.altura).toBeCloseTo(meio(BOLSOS_ARENA.soleira) * 1000, 9);
    expect(P.soleira.altura).toBe(5);
    expect(P.bolsos.meiaLargura).toBeCloseTo(meio(BOLSOS_ARENA.meiaLargura), 9);
    expect(P.bolsos.meiaLargura).toBe(0.15);
  });

  it('a soleira no mapa: pico de 36,3 mm na boca (3,3 mm acima da borda da tigela depois do desfoque), face < √3', () => {
    let pico = -Infinity, decliveMax = 0;
    for (let r = 205; r <= 221; r += 0.5) {
      pico = Math.max(pico, h(r, BOLSO));
      decliveMax = Math.max(decliveMax, h(r + 0.5, BOLSO) - h(r - 0.5, BOLSO));
    }
    expect(Math.abs(pico - perfilTigela(P.raio) - 3.3)).toBeLessThan(0.2);
    expect(decliveMax).toBeLessThan(Math.sqrt(3));
  });

  it('as 4 saídas medidas pelo compilador ficam em ±0,15 rad (±0,01) e o raio de fora não muda', async () => {
    const a = compilarArena('arena', await carregarDadosNode());
    expect(a.saidas).toHaveLength(4);
    for (const s of a.saidas) expect(Math.abs(s.largura / 2 - 0.15)).toBeLessThan(0.01);
    expect(a.raioFora).toBeCloseTo(0.2326, 4);
  });
});
