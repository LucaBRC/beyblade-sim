// claude---(testes-contorno)
// Contorno externo da peça em fatias: raio da amostra k = maior distância ao eixo Y dos pontos da
// superfície com ângulo em [θk − Δ/2, θk + Δ/2), Δ = 2π/n, θk = kΔ (de +x para +z).
import { describe, it, expect } from 'vitest';
import { contornoDe } from '../../pipeline/contorno.ts';
import { RODAS } from './rodas-contorno.ts'; // claude---(testes-camadas)
import { CONTORNOS_DUMP_SOLTAS } from './massas-dump-soltas.ts'; // claude---(leva-dump-soltas)
import { CONTORNOS_THINGIVERSE } from './massas-thingiverse.ts'; // claude---(leva-thingiverse)
import { CONTORNOS_METAL_PECAS } from './massas-metal-pecas.ts'; // claude---(metal-pecas)

const mm = 0.001;

/** Triângulos (9 números cada) de uma caixa alinhada aos eixos, em m. */
function caixa(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): Float64Array {
  const p = [
    [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
    [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1],
  ];
  const quads = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]];
  const t: number[] = [];
  for (const [a, b, c, d] of quads as [number, number, number, number][]) {
    t.push(...p[a]!, ...p[b]!, ...p[c]!, ...p[a]!, ...p[c]!, ...p[d]!);
  }
  return new Float64Array(t);
}

/** Lateral de um cilindro de raio r com s segmentos, de y0 a y1 (sem tampas). */
function cilindro(r: number, y0: number, y1: number, s: number): Float64Array {
  const t: number[] = [];
  for (let i = 0; i < s; i++) {
    const a = (2 * Math.PI * i) / s, b = (2 * Math.PI * (i + 1)) / s;
    const A = [r * Math.cos(a), r * Math.sin(a)] as const, B = [r * Math.cos(b), r * Math.sin(b)] as const;
    t.push(A[0], y0, A[1], B[0], y0, B[1], B[0], y1, B[1]);
    t.push(A[0], y0, A[1], B[0], y1, B[1], A[0], y1, A[1]);
  }
  return new Float64Array(t);
}

describe('contorno (sintético)', () => {
  it('cilindro: fatias de 1 mm cobrindo a altura, raio constante', () => {
    const faixas = contornoDe(cilindro(10 * mm, 0, 3 * mm, 64), { n: 32, alturaFaixa: 1 * mm });
    expect(faixas).toHaveLength(3);
    expect(faixas[0]!.y0).toBeCloseTo(0, 9);
    expect(faixas[2]!.y1).toBeCloseTo(3 * mm, 9);
    for (const f of faixas) {
      expect(f.raios).toHaveLength(32);
      for (const r of f.raios) {
        expect(r).toBeGreaterThan(10 * mm * Math.cos(Math.PI / 64) - 0.01 * mm);
        expect(r).toBeLessThanOrEqual(10 * mm + 1e-12);
      }
    }
  });

  it('caixa 10 × 4 mm: o raio de cada amostra é o máximo dentro do setor dela', () => {
    const n = 32, meio = Math.PI / n; // meia largura do setor
    const faixas = contornoDe(caixa(-5 * mm, 5 * mm, 0, 1 * mm, -2 * mm, 2 * mm), { n, alturaFaixa: 1 * mm });
    expect(faixas).toHaveLength(1);
    const r = faixas[0]!.raios;
    expect(r[0]!).toBeCloseTo((5 * mm) / Math.cos(meio), 4); // face x = 5
    expect(r[8]!).toBeCloseTo((2 * mm) / Math.cos(meio), 4); // θ = 90°, face z = 2
    expect(r[4]!).toBeCloseTo((2 * mm) / Math.sin(Math.PI / 4 - meio), 4); // θ = 45°, face z = 2
    expect(r[16]!).toBeCloseTo(r[0]!, 6); // simetria
  });

  // claude---(material-peca) o float32 do STL põe 16 mm em 16,0000019: não nasce uma 17ª faixa de nanômetros
  it('peça de 16,0000019 mm: 16 faixas, a última termina no topo e nenhuma tem y0 = y1', () => {
    const faixas = contornoDe(cilindro(10 * mm, 0, 16.0000019 * mm, 64), { n: 32, alturaFaixa: 1 * mm });
    expect(faixas).toHaveLength(16);
    expect(faixas[15]!.y1).toBe(16.0000019 * mm);
    for (const f of faixas) expect(Number(f.y1.toPrecision(6))).toBeGreaterThan(Number(f.y0.toPrecision(6)));
  });

  it('fatia sem material num ângulo fica com raio 0', () => {
    // só um bloco em x > 0: os ângulos do lado de x < 0 não têm superfície
    const faixas = contornoDe(caixa(3 * mm, 5 * mm, 0, 1 * mm, -1 * mm, 1 * mm), { n: 16, alturaFaixa: 1 * mm });
    expect(faixas[0]!.raios[8]).toBe(0);
    expect(faixas[0]!.raios[0]!).toBeGreaterThan(4.9 * mm);
  });
});

// claude---(testes-camadas) o inventário das peças com contorno só conta a tabela de fontes (nenhuma malha é lida): camada comum.
// As medidas das malhas do acervo estão no contorno.pesado.test.ts (L2); o nome do grupo é o de sempre, para a contagem dos testes.
describe('contorno (peças reais)', () => {
  // claude---(juntar-6) claude---(leva-dump-combos) claude---(leva-rex-serpent) claude---(beys-lote-a) claude---(beys-lote-b) claude---(sistema-4d)
  // claude---(integra-modelos) claude---(integra-stl) claude---(assets-l1a)
  it('há 183 peças com contorno: 72 rodas de metal, 68 clear wheels, 38 tracks, 5 fundos 4D', () => {
    // claude---(juntar-6) +3 do Storm Aquario v2 (leva-v2-a); 137 (dump-combos + rex-serpent) + 10 da leva-dump-soltas + 8 da leva-thingiverse + 21 da
    // leva-evolution-ds // claude---(modos-assets) +6 rodas na pose do 2º modo
    // claude---(metal-pecas) +3 tracks; claude---(uml-drago) +1 clear wheel (a Assault)
    expect(RODAS).toHaveLength(137 + CONTORNOS_DUMP_SOLTAS.length + CONTORNOS_THINGIVERSE.length + 21 + 3 + CONTORNOS_METAL_PECAS.length + 1);
    // claude---(leva-evolution-ds) +14 rodas // claude---(juntar-6)
    expect(RODAS.filter((f) => f.id.startsWith('mw-'))).toHaveLength(
      50 + 14 + 1 + [...CONTORNOS_DUMP_SOLTAS, ...CONTORNOS_THINGIVERSE].filter((id) => id.startsWith('mw-')).length
    );
    // claude---(leva-evolution-ds) +5 anéis // claude---(juntar-6)
    expect(RODAS.filter((f) => f.id.startsWith('cw-'))).toHaveLength(
      53 + 5 + 1 + 1 + [...CONTORNOS_DUMP_SOLTAS, ...CONTORNOS_THINGIVERSE].filter((id) => id.startsWith('cw-')).length
    );
    expect(RODAS.filter((f) => f.fundo4d).map((f) => f.id)).toEqual(['bo-f-d', 'bo-x-d', 'bo-f-s', 'bo-bd', 'bo-dd']); // claude---(integra-assets)
  });
});
