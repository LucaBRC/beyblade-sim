// claude---(testes-camadas) L2 (pesada): contorno das peças reais do acervo (STL).
// L2: não roda no vitest comum (vite.config.ts exclui *.pesado.test.ts); roda por npm run testes:pesados e pelo portão. Sintéticos: contorno.test.ts.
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
