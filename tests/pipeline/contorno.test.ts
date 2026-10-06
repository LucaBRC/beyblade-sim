// claude---(testes-contorno)
// Contorno externo da peça em fatias: raio da amostra k = maior distância ao eixo Y dos pontos da
// superfície com ângulo em [θk − Δ/2, θk + Δ/2), Δ = 2π/n, θk = kΔ (de +x para +z).
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { contornoDe } from '../../pipeline/contorno.ts';
import { ACERVO, FONTES, carregarTriangulos } from '../../pipeline/fontes.ts';
import { limites } from '../../pipeline/malha.ts'; // claude---(beys-novos)
import { CONTORNOS_DUMP_SOLTAS } from './massas-dump-soltas.ts'; // claude---(leva-dump-soltas)
import { CONTORNOS_THINGIVERSE } from './massas-thingiverse.ts'; // claude---(leva-thingiverse)
import { CONTORNOS_METAL_PECAS } from './massas-metal-pecas.ts'; // claude---(metal-pecas)

const mm = 0.001;

/**
 * claude---(beys-novos) yMin, yMax e raioMax da peça (m) pela mesma conta de massa.ts e massa-voxel.ts: caixa dos
 * triângulos e maior x² + z² dos vértices. O geometriaDe dava os mesmos três números, mas refazia a massa por voxel
 * (~38 s por roda; com 27 rodas o arquivo passaria de 17 min).
 */
function extensaoDa(tri: Float64Array): { yMin: number; yMax: number; raioMax: number } {
  const { min, max } = limites(tri);
  let r2 = 0;
  for (let i = 0; i < tri.length; i += 3) r2 = Math.max(r2, tri[i]! ** 2 + tri[i + 2]! ** 2);
  return { yMin: min[1] * mm, yMax: max[1] * mm, raioMax: Math.sqrt(r2) * mm };
}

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

/** O carregarTriangulos devolve mm; o contorno do jogo é em metros. */
const emMetros = (tri: Float64Array): Float64Array => tri.map((x) => x * mm);

const temAcervo = existsSync(ACERVO);
const RODAS = FONTES.filter((f) => /^(mw|cw|tr)-/.test(f.id) || f.fundo4d === true); // claude---(sistema-4d) e o fundo 4D

describe.skipIf(!temAcervo)('contorno (peças reais)', () => {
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

  for (const f of RODAS) {
    it(`${f.id}: o maior raio bate com o raioMax da geometria e as fatias cobrem a altura`, () => {
      const tri = carregarTriangulos(f);
      const g = extensaoDa(tri); // claude---(beys-novos)
      const faixas = contornoDe(emMetros(tri), { n: 128, alturaFaixa: 1 * mm });
      const maior = Math.max(...faixas.flatMap((x) => x.raios));
      expect(Math.abs(maior - g.raioMax)).toBeLessThan(0.05 * mm);
      expect(faixas[0]!.y0).toBeCloseTo(g.yMin, 9);
      expect(faixas.at(-1)!.y1).toBeCloseTo(g.yMax, 9);
      expect(faixas.length).toBe(Math.ceil((g.yMax - g.yMin) / mm - 1e-5));
    });
  }

  it('Storm: a fatia do meio tem pelo menos 3 asas (máximos locais com 1 mm de relevo)', () => {
    const f = RODAS.find((x) => x.id === 'mw-storm')!;
    const faixas = contornoDe(emMetros(carregarTriangulos(f)), { n: 128, alturaFaixa: 1 * mm });
    const r = faixas[Math.floor(faixas.length / 2)]!.raios;
    let asas = 0;
    for (let k = 0; k < r.length; k++) {
      const janela = Array.from({ length: 17 }, (_, j) => r[(k + j - 8 + r.length) % r.length]!);
      if (r[k] === Math.max(...janela) && r[k]! - Math.min(...janela) > 1 * mm) asas++;
    }
    expect(asas).toBeGreaterThanOrEqual(3);
  });

  // Fandom (Energy Ring - L-Drago II): a borracha cobre a maior parte da circunferência e parte do
  // topo. No dump, só a L-Drago II tem duas malhas de corpo; a 1A é a camada de fora (até 23,46 mm).
  // claude---(beys-lote-a) e o R145 (teste abaixo)
  it('L-Drago II: a borracha (malha 1A) é a superfície de fora em 60–85% da volta; fora ela, só o R145 tem borracha', () => {
    const f = RODAS.find((x) => x.id === 'cw-l-drago-ii')!;
    expect(f.malhaBorracha).toBe('mesh0_CW_L_Drago2_1A_Mat');
    // claude---(leva-dump-soltas) o 4D Core do dump
    expect(RODAS.filter((x) => x.malhaBorracha !== undefined).map((x) => x.id)).toEqual(['cw-l-drago-ii', 'tr-r145', 'cw-destructor-dump']);
    const todo = contornoDe(emMetros(carregarTriangulos(f)), { n: 128, alturaFaixa: 1 * mm });
    const extensao = [todo[0]!.y0, todo.at(-1)!.y1] as const;
    const borracha = contornoDe(emMetros(carregarTriangulos(f, f.malhaBorracha)), { n: 128, alturaFaixa: 1 * mm, extensao });
    expect(borracha).toHaveLength(todo.length);
    borracha.forEach((b, i) => {
      expect(b.y0).toBeCloseTo(todo[i]!.y0, 9);
      b.raios.forEach((r, k) => expect(r).toBeLessThanOrEqual(todo[i]!.raios[k]! + 1e-9));
    });
    let deFora = 0;
    for (let k = 0; k < 128; k++) {
      const fora = Math.max(...todo.map((x) => x.raios[k]!));
      const daBorracha = Math.max(...borracha.map((x) => x.raios[k]!));
      if (daBorracha >= fora - 0.05 * mm) deFora++;
    }
    expect(deFora / 128).toBeGreaterThan(0.6);
    expect(deFora / 128).toBeLessThan(0.85);
  });

  // claude---(beys-lote-a) Fandom (Spin Track - Rubber 145): três asas de borracha dura. No dump, a malha 0A é um anel
  // (raio ≥ 12,9 mm) com as 3 asas (até 19,98 mm), de y 3,7 a 7,5 mm; a 1A é o corpo, que vai do chão ao topo.
  it('R145: a borracha (malha 0A) é a superfície de fora em toda a volta nas fatias das asas e não existe nas outras', () => {
    const f = RODAS.find((x) => x.id === 'tr-r145')!;
    expect(f.malhaBorracha).toBe('mesh1_TR_R1450A_Mat');
    const todo = contornoDe(emMetros(carregarTriangulos(f)), { n: 128, alturaFaixa: 1 * mm });
    const extensao = [todo[0]!.y0, todo.at(-1)!.y1] as const;
    const borracha = contornoDe(emMetros(carregarTriangulos(f, f.malhaBorracha)), { n: 128, alturaFaixa: 1 * mm, extensao });
    const comBorracha = borracha.map((b, i) => (Math.max(...b.raios) > 0 ? i : -1)).filter((i) => i >= 0);
    expect(comBorracha).toEqual([3, 4, 5, 6, 7]); // y de 3 a 8 mm
    for (const i of [4, 5, 6]) {
      borracha[i]!.raios.forEach((r, k) => expect(r).toBeGreaterThanOrEqual(todo[i]!.raios[k]! - 0.05 * mm));
      expect(Math.max(...borracha[i]!.raios)).toBeGreaterThan(19.9 * mm);
    }
  });
});
