// claude---(estadio-arena)
// Mapa de altura do estádio do beyblade-arena: formato, em dia com o gerador e perfil medido no mapa decodificado
// (depois do desfoque e da quantização), não na fórmula. Não depende do acervo.
import { describe, it, expect } from 'vitest';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { GRADE_ARENA, PERFIL_ARENA as P, gerarAlturasArena } from '../../pipeline/alturas-arena.ts';
import type { AlturasGeradas } from '../../src/content/formatos-gerados.ts';
import { medirParede } from '../../src/content/medir-parede.ts';

async function carregar(): Promise<AlturasGeradas> {
  const caminho = resolve(join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', 'data', 'estadios', 'arena.alturas.gerado.ts'));
  return (await import(pathToFileURL(caminho).href)).default;
}

/** Altura (mm) bilinear em (x, z) mm, do base64. */
function amostrador(d: AlturasGeradas): (x: number, z: number) => number {
  const b = Buffer.from(d.base64, 'base64');
  const a = (ix: number, iz: number): number => b.readUInt16LE((iz * d.n + ix) * 2) * d.unidadeMm;
  return (x, z) => {
    const fx = (x - d.origemMm) / d.passoMm, fz = (z - d.origemMm) / d.passoMm;
    const ix = Math.floor(fx), iz = Math.floor(fz), tx = fx - ix, tz = fz - iz;
    return a(ix, iz) * (1 - tx) * (1 - tz) + a(ix + 1, iz) * tx * (1 - tz) + a(ix, iz + 1) * (1 - tx) * tz + a(ix + 1, iz + 1) * tx * tz;
  };
}

const polar = (r: number, ang: number): [number, number] => [r * Math.cos(ang), r * Math.sin(ang)];
/** ângulos fora dos bolsos (no meio das paredes: 0°, 90°, 180°, 270°) e alguns quaisquer */
const ANGULOS_PAREDE = [0, 0.3, Math.PI / 2, 2, Math.PI, 4.2, (3 * Math.PI) / 2, 5.9];
const parabola = (r: number) => P.profundidade * (r / P.raio) ** 2;

describe('estádio arena: mapa de alturas', () => {
  it('formato igual ao do bb10: Uint16 LE em base64, n·n·2 bytes, unidade 0,01 mm', async () => {
    const d = await carregar();
    expect(d).toMatchObject({ id: 'arena', n: GRADE_ARENA.n, passoMm: 1, origemMm: GRADE_ARENA.origem, unidadeMm: 0.01, sigmaMm: 1.5 });
    expect(Buffer.from(d.base64, 'base64').byteLength).toBe(d.n * d.n * 2);
  });

  it('arquivo data/estadios está em dia com o gerador', async () => {
    expect((await carregar()).base64 === gerarAlturasArena().dados.base64).toBe(true);
  });

  it('centro: inclinação 0 (simétrico) e puxa para o meio (h sobe ~0,28 mm até r = 20)', async () => {
    const h = amostrador(await carregar());
    for (const a of ANGULOS_PAREDE) {
      const [x, z] = polar(3, a);
      expect(Math.abs(h(x, z) - h(-x, -z))).toBeLessThanOrEqual(0.011); // declive no centro: 0 (± 1 unidade)
    }
    const subida = h(20, 0) - h(0, 0);
    expect(subida).toBeGreaterThan(0.2);
    expect(Math.abs(subida - parabola(20))).toBeLessThan(0.03);
  });

  it('monotônica do centro até a parede, sem vale (não estrita: ≥ −1 unidade por mm)', async () => {
    const h = amostrador(await carregar());
    for (const a of [...ANGULOS_PAREDE, Math.PI / 4, (5 * Math.PI) / 4]) {
      let antes = h(...polar(0, a));
      for (let r = 1; r <= P.raio - 3; r++) {
        const agora = h(...polar(r, a));
        expect(agora - antes, `ângulo ${a.toFixed(2)}, r ${r}`).toBeGreaterThanOrEqual(-0.01);
        antes = agora;
      }
    }
  });

  it('crista em r = 0,82·217 = 178 mm (pico do resíduo mapa − parábola), com 2,5 mm (±0,2)', async () => {
    const h = amostrador(await carregar());
    let rPico = 0, pico = -Infinity;
    for (let r = 100; r <= P.raio - 5; r += 0.5) {
      const res = h(r, 0) - parabola(r);
      if (res > pico) { pico = res; rPico = r; }
    }
    expect(Math.abs(rPico - 0.82 * 217)).toBeLessThanOrEqual(1.5);
    expect(Math.abs(pico - P.alturaCrista)).toBeLessThan(0.2);
  });

  it('inclinação perto da borda ~15° (14 a 16°, a 6 mm da parede: fora do alcance do desfoque, 3σ = 4,5 mm)', async () => {
    const h = amostrador(await carregar());
    const r = P.raio - 6;
    const graus = (Math.atan((h(r + 1, 0) - h(r - 1, 0)) / 2) * 180) / Math.PI;
    expect(graus).toBeGreaterThan(14);
    expect(graus).toBeLessThan(16);
  });

  it('parede: faces medidas em ~217 e ~227 mm; fora dela, 0 (o tampo da mesa)', async () => {
    const d = await carregar();
    const b = Buffer.from(d.base64, 'base64');
    const p = medirParede({
      n: d.n, passo: d.passoMm / 1000, origem: d.origemMm / 1000,
      alturas: Float64Array.from({ length: d.n * d.n }, (_, i) => (b.readUInt16LE(i * 2) * d.unidadeMm) / 1000),
    });
    expect(Math.abs(p.interno * 1000 - P.raio)).toBeLessThan(1.5);
    expect(Math.abs(p.externo * 1000 - (P.raio + P.espessuraParede))).toBeLessThan(1.5);
    const h = amostrador(d);
    for (const a of [0, Math.PI / 4, 1, 2.5]) expect(h(...polar(P.raio + P.rampaBolso + 6, a))).toBe(0);
  });

  it('bolsos: sem parede em 45° + k·90° (±0,15 rad menos a borda do desfoque); parede entre eles', async () => { // claude---(estadio-arena) ±0,26 → ±0,15
    const h = amostrador(await carregar());
    const topo = h(P.raio + 5, 0);
    const anel = P.raio + P.espessuraParede / 2;
    for (let k = 0; k < 4; k++) {
      const centro = Math.PI / 4 + (k * Math.PI) / 2;
      for (const da of [0, 0.1, -0.1, 0.13, -0.13]) expect(h(...polar(anel, centro + da))).toBeLessThan(topo / 2);
      for (const da of [0.18, -0.18, Math.PI / 4]) expect(h(...polar(anel, centro + da))).toBeGreaterThan(topo * 0.9);
    }
  });
});
