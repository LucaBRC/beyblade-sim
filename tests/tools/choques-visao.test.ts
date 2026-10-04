// claude---(debug-c)
// Todo fato `choque` da sim chega à visão (som, VFX e depuração). Antes, o contato recalculado depois do passo voltava
// null quando os beys já tinham se separado no próprio tick (as pancadas fortes) e o choque sumia: 12 de 34 em 6 sementes.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto, novaRodada, avancar } from '../../src/tools/visao/batalha.ts';
import { pontoDeReserva } from '../../src/tools/visao/choque-ponto.ts';
import { atacante } from '../../src/tools/visao/depuracao-choque.ts';

const ctx = criarContexto(await carregarDadosNode());

describe('choques na visão', () => {
  it('nenhum choque da sim se perde (Ray Unicorno × Vulcan Horuseus, semente 1, que perdia 2 de 4)', () => {
    const r = novaRodada(ctx, 'ray-unicorno-d125cs', 'vulcan-horuseus-145d', 1);
    let fatos = 0, vistos = 0;
    for (let t = 0; t < 120_000 && !r.resultado; t++) {
      const k = avancar(r, ctx);
      fatos += r.ultimos.filter((x) => x.tipo === 'choque').length;
      vistos += k.length;
    }
    expect(fatos).toBeGreaterThan(0);
    expect(vistos).toBe(fatos);
  }, 60_000);

  it('ponto de reserva: na reta dos centros, normal de b para a', () => {
    const r = novaRodada(ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 3);
    const [a, b] = r.mundo.corpos;
    a!.p = { x: 0.05, y: 0.01, z: 0 }; b!.p = { x: 0, y: 0.01, z: 0 };
    const { ponto, normal } = pontoDeReserva(a!, b!);
    expect(normal.x).toBeCloseTo(1, 9); expect(normal.y).toBe(0); expect(normal.z).toBeCloseTo(0, 9);
    expect(ponto.x).toBeGreaterThan(0); expect(ponto.x).toBeLessThan(0.05); expect(ponto.z).toBeCloseTo(0, 9);
  });

  it('quem atacou é quem fecha mais rápido ao longo da normal', () => {
    const normal = { x: 1, y: 0, z: 0 }; // de b para a
    const parado = { x: 0, y: 0, z: 0 };
    expect(atacante({ normal, a: 0, b: 1, va: { x: -2, y: 0, z: 0 }, vb: parado }).atacou).toBe(0);
    expect(atacante({ normal, a: 0, b: 1, va: parado, vb: { x: 2, y: 0, z: 0 } }).atacou).toBe(1);
  });
});
