// claude---(leva-estadios-outros)
// claude---(testes-camadas) L2 (pesada): lê o acervo; roda por npm run testes:pesados e pelo portão, não no vitest comum (vite.config.ts).
import { it, expect } from 'vitest';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ACERVO } from '../../pipeline/fontes.ts';
import { rasterizarAlturas } from '../../pipeline/estadio.ts';
import { ESTADIOS_OUTROS } from '../../pipeline/estadios-outros-lista.ts';
import { gerarAlturasOutros, triangulosDaFonte } from '../../pipeline/estadios-outros.ts';
import type { EstadioOutros, FonteOutros } from '../../pipeline/estadios-outros.ts';
import type { AlturasGeradas } from '../../src/content/formatos-gerados.ts';
import { ausentes, describeAssets, itAssets } from './exige-assets.ts'; // claude---(testes-camadas)

const FONTES_OUTROS = ESTADIOS_OUTROS.map((e) => join(ACERVO, e.fonte.arquivo));
const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const por = (id: string): EstadioOutros => ESTADIOS_OUTROS.find((e) => e.id === id)!;
/** raio (mm) de cada vértice com y ≥ ymin */
const raios = (tri: Float64Array, ymin = -Infinity): number[] => {
  const r: number[] = [];
  for (let i = 0; i < tri.length; i += 3) if (tri[i + 1]! >= ymin) r.push(Math.hypot(tri[i]!, tri[i + 2]!));
  return r;
};
const grade = { n: 431, passo: 1, origem: -215 };

describeAssets('estádios do DS, do Thingiverse e do Tinkercad: pipeline', ausentes(...FONTES_OUTROS), () => {
  it('os mapas gerados em data/ são os que o pipeline gera hoje (1 mm, σ 1,5 mm, 0,01 mm por unidade)', async () => {
    for (const e of ESTADIOS_OUTROS) {
      const arq = resolve(join(raiz, 'data', 'estadios', `${e.id}.alturas.gerado.ts`));
      const gravado: AlturasGeradas = (await import(pathToFileURL(arq).href)).default;
      const { dados } = gerarAlturasOutros(e);
      expect(gravado).toEqual(dados);
      expect(gravado).toMatchObject({ id: e.id, n: 2 * e.raio + 1, passoMm: 1, origemMm: -e.raio, unidadeMm: 0.01, sigmaMm: 1.5 });
      expect(Buffer.from(gravado.base64, 'base64').byteLength).toBe(gravado.n ** 2 * 2);
    }
  });

  it('DS: a borda da tigela (topo da parede, ou o aro no Dead or Alive) cai em r 165 mm, ou seja Ø 330 como o bb_1', () => {
    for (const id of ['ds-normal', 'ds-gravel', 'ds-ice', 'ds-tournament']) {
      const tri = Float64Array.from(triangulosDaFonte(por(id).fonte).triangulos.flatMap((t) => [...t]));
      let ymax = 0;
      for (let i = 1; i < tri.length; i += 3) ymax = Math.max(ymax, tri[i]!);
      expect(Math.min(...raios(tri, ymax - 0.5)), id).toBeCloseTo(165, 0);
    }
    const dead = triangulosDaFonte(por('ds-dead-or-alive').fonte);
    const tigela = dead.triangulos[dead.nomes.indexOf('polygon0')]!;
    expect(Math.max(...raios(tigela))).toBeCloseTo(165, 0);
  });

  it('DS: o ponto mais baixo do modelo é o y = 0 (o mapa é uint16) e o eixo da tigela está na origem', () => {
    for (const id of ['ds-normal', 'ds-gravel', 'ds-ice', 'ds-tournament', 'ds-dead-or-alive']) {
      const t = triangulosDaFonte(por(id).fonte).triangulos;
      const ys = t.flatMap((m) => Array.from({ length: m.length / 3 }, (_, i) => m[3 * i + 1]!));
      expect(Math.min(...ys), id).toBeCloseTo(0, 6);
    }
    // Normal: o anel de y = 0,45 (casca) estava em z = −0,0745 no arquivo; com o centro [0, −0,0745] fica em z ≈ 0
    const normal = triangulosDaFonte(por('ds-normal').fonte).triangulos[0]!;
    let zMin = Infinity, zMax = -Infinity;
    for (let i = 0; i < normal.length; i += 3) { zMin = Math.min(zMin, normal[i + 2]!); zMax = Math.max(zMax, normal[i + 2]!); }
    expect((zMin + zMax) / 2).toBeCloseTo(0, 0);
  });

  it('hexágonos: BeyStadium.stl (2660890) é DUPLICATA do Fixed (mesma cobertura, Δ de altura ≤ 1,5 mm); o FlatBottom tem o mesmo contorno e OUTRO fundo',
    () => {
    const fixed = por('hexagono-fixed');
    const orig: FonteOutros = { ...fixed.fonte, arquivo: 'malhas-imprimiveis/thingiverse-2660890-beyblade-metal-fight-hexagon-stadium/BeyStadium.stl' };
    const mapa = (f: FonteOutros): Float64Array => rasterizarAlturas(triangulosDaFonte(f).triangulos, grade);
    const a = mapa(fixed.fonte), b = mapa(orig), c = mapa(por('hexagono-flatbottom').fonte);
    let dif = 0, cobDif = 0, cobDifFlat = 0, maxFlat = 0;
    a.forEach((v, i) => {
      dif = Math.max(dif, Math.abs(v - b[i]!));
      if ((v > 0) !== (b[i]! > 0)) cobDif++;
      if ((v > 0) !== (c[i]! > 0)) cobDifFlat++;
      maxFlat = Math.max(maxFlat, Math.abs(v - c[i]!));
    });
    expect(cobDif).toBe(0);
    expect(dif).toBeLessThan(1.5); // 0,098 unidade (na grade de 1 mm) × 14,47 mm/unidade = 1,42 mm
    expect(cobDifFlat / a.filter((v) => v > 0).length).toBeLessThan(0.01); // o mesmo hexágono
    expect(maxFlat).toBeGreaterThan(8); // o fundo é outro: o centro e a tigela diferem em mais de 8 mm
  });

  it('Pigworthy: Ø 181,99 mm × 1,813 = Ø 330 (escala de projeto); Caneruyank: largura 372 mm; Burst: 200 mm × 1,86 = 372 mm', () => {
    expect(2 * Math.max(...raios(triangulosDaFonte(por('pigworthy-centro').fonte).triangulos[0]!))).toBeCloseTo(330, 0);
    const cane = triangulosDaFonte(por('caneruyank-octogono').fonte).triangulos[0]!;
    let xMin = Infinity, xMax = -Infinity;
    for (let i = 0; i < cane.length; i += 3) { xMin = Math.min(xMin, cane[i]!); xMax = Math.max(xMax, cane[i]!); }
    expect(xMax - xMin).toBeCloseTo(372, 1);
    expect((xMax + xMin) / 2).toBeCloseTo(0, 0);
    const burst = triangulosDaFonte(por('burst-custom').fonte);
    expect(2 * Math.max(...burst.triangulos.flatMap((t) => raios(t)))).toBeCloseTo(2 * 91.99 * 1.86, 0); // o anel da tigela, sem as abas de canto
  });

  it('Burst: 4 grupos de cor entram e o das 4 abas de canto (group_0_12568524) fica de fora', () => {
    const { nomes } = triangulosDaFonte(por('burst-custom').fonte);
    expect(nomes.sort()).toEqual(['group_0_10988977', 'group_0_3684408', 'group_0_6383466', 'group_1_2829873']);
  });
});
