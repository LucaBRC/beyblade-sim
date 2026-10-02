// claude---(pipeline-estadio)
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ACERVO } from '../../pipeline/fontes.ts';
import { gerarAlturasBb10 } from '../../pipeline/alturas-bb10.ts';
import type { AlturasGeradas } from '../../src/content/formatos-gerados.ts';
import { medirParede } from '../../src/content/medir-parede.ts'; // claude---(estadio-real)

const temAcervo = existsSync(ACERVO);

async function carregar(): Promise<AlturasGeradas> {
  const caminho = resolve(join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', 'data', 'estadios', 'bb10.alturas.gerado.ts'));
  return (await import(pathToFileURL(caminho).href)).default;
}

/** Altura (mm) por interpolação bilinear em (x, z) mm. */
function amostrador(d: AlturasGeradas): (x: number, z: number) => number {
  const b = Buffer.from(d.base64, 'base64');
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const a = (ix: number, iz: number): number => dv.getUint16((iz * d.n + ix) * 2, true) * d.unidadeMm;
  return (x, z) => {
    const fx = (x - d.origemMm) / d.passoMm;
    const fz = (z - d.origemMm) / d.passoMm;
    const ix = Math.floor(fx), iz = Math.floor(fz), tx = fx - ix, tz = fz - iz;
    return a(ix, iz) * (1 - tx) * (1 - tz) + a(ix + 1, iz) * tx * (1 - tz) + a(ix, iz + 1) * (1 - tx) * tz + a(ix + 1, iz + 1) * tx * tz;
  };
}

// claude---(estadio-real) a malha do dump é reduzida/ampliada para o diâmetro real (Fandom, Beystadium Attack Type: 34 cm).
// Medidas do dump sem fator: parede externa 357,28 mm; centro 11,4 mm; plano até 95,4 mm; borda 46,4 mm; paredes até 96,4 mm.
const DIAMETRO_REAL_MM = 340;
const PAREDE_EXTERNA_DUMP_MM = 357.277;
const medidasEmM = (d: AlturasGeradas) => ({
  n: d.n, passo: d.passoMm / 1000, origem: d.origemMm / 1000,
  alturas: Float64Array.from({ length: d.n * d.n }, (_, i) => {
    const b = Buffer.from(d.base64, 'base64');
    return (b.readUInt16LE(i * 2) * d.unidadeMm) / 1000;
  }),
});

const graus = (r: number, g: number): [number, number] => [r * Math.cos((g * Math.PI) / 180), r * Math.sin((g * Math.PI) / 180)];
const angulos = Array.from({ length: 360 }, (_, i) => i);

describe.skipIf(!temAcervo)('estádio bb10 (acervo)', () => {
  it('metadados e tamanho do base64 batem com a grade', async () => {
    const d = await carregar();
    expect(d).toMatchObject({ id: 'bb10', n: 451, passoMm: 1, origemMm: -225, unidadeMm: 0.01, sigmaMm: 1.5 });
    expect(d.malhas).toHaveLength(7);
    expect(d.fatorEscala).toBeDefined(); // claude---(estadio-real)
    expect(Buffer.from(d.base64, 'base64').byteLength).toBe(451 * 451 * 2);
  });

  it('arquivo data/estadios está em dia com o acervo', async () => {
    expect((await carregar()).base64 === gerarAlturasBb10().dados.base64).toBe(true);
  });

  // claude---(estadio-real) o fator vem da malha (340 mm ÷ parede externa do dump) e a parede gerada mede 340 mm (±2%)
  it('o fator de escala leva a parede externa a 340 mm (±2%)', async () => {
    const d = await carregar();
    expect(Math.abs(d.fatorEscala! - DIAMETRO_REAL_MM / PAREDE_EXTERNA_DUMP_MM)).toBeLessThan(1e-4);
    const parede = medirParede(medidasEmM(d));
    const diametro = 2000 * parede.externo;
    expect(Math.abs(diametro / DIAMETRO_REAL_MM - 1)).toBeLessThan(0.02);
  });

  it('centro a ~11,4 mm × fator e plano em r < 80 mm × fator', async () => {
    const d = await carregar();
    const K = d.fatorEscala!;
    const h = amostrador(d);
    expect(Math.abs(h(0, 0) - 11.4 * K)).toBeLessThan(0.3);
    let min = Infinity, max = -Infinity;
    for (let r = 0; r < 80 * K; r += 2) {
      for (const g of angulos) {
        const v = h(...graus(r, g));
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
    }
    expect(max - min).toBeLessThan(0.1);
  });

  it('borda da tigela (r 160–166 × fator): altura entre 35 e 47 mm × fator no ponto mais baixo de cada raio', async () => {
    // A parede (~96 mm) começa em r ≈ 163; fora das saídas o máximo em r = 160–166 chega a ~85 mm.
    // O que fecha com 35–47 é o mínimo sobre os ângulos: a rampa das saídas, em ~36 mm (r = 160) a ~46 mm (r = 166).
    const d = await carregar();
    const K = d.fatorEscala!;
    const h = amostrador(d);
    for (const r of [160, 163, 166]) {
      const baixo = Math.min(...angulos.map((g) => h(...graus(r * K, g))));
      expect(baixo).toBeGreaterThan(35 * K);
      expect(baixo).toBeLessThan(47 * K);
    }
  });

  it('no meio da parede (r = 172 mm × fator) há exatamente 3 trechos baixos (saídas) e o resto é parede alta', async () => {
    const d = await carregar();
    const K = d.fatorEscala!;
    const h = amostrador(d);
    const v = angulos.map((g) => h(...graus(172 * K, g)));
    const baixo = v.map((x) => x < 60 * K);
    const trechos = baixo.filter((b, i) => b && !baixo[(i + 359) % 360]).length; // começos de trecho, circular
    expect(trechos).toBe(3);
    // parede: o resto ultrapassa 90 mm
    expect(Math.max(...v)).toBeGreaterThan(90 * K);
    expect(Math.max(...v)).toBeLessThan(100 * K);
    expect(Math.min(...v)).toBeGreaterThan(40 * K);
  });
});
