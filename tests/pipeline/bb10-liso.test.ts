// claude---(tigela-lisa) O mapa do BB-10 de tigela lisa: regerado é o arquivo gravado, só a tigela muda (parede e saídas não), e o
// mapa do BB-10 de hoje não mudou (o estádio novo é um toggle: o padrão e os replays seguem os mesmos).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { ANEIS_BB10, FAIXA_EMENDA_MM, decodificar, gerarAlturasBb10Liso, perfilBb10 } from '../../pipeline/alturas-bb10-liso.ts';
import { avaliarPerfil } from '../../pipeline/perfil-tigela.ts';
import bb10 from '../../data/estadios/bb10.alturas.gerado.ts';
import liso from '../../data/estadios/bb10-liso.alturas.gerado.ts';

/** sha256 de data/estadios/bb10.alturas.gerado.ts em origin/master (e1b1f7b): quem muda o mapa do BB-10 troca este valor de propósito */
const SHA_BB10 = 'd6762388b2d314714922746aea261f1bb5f6e5b0eea7c45152b9b50d17aafb74';

describe('mapa do BB-10 (o de hoje)', () => {
  it('o arquivo gerado do bb10 não mudou (unidade de 10 µm, sem o perfil liso)', () => {
    // claude---(tigela-lisa) o checkout do Windows grava CRLF: o hash é do texto com LF
    const arquivo = readFileSync(new URL('../../data/estadios/bb10.alturas.gerado.ts', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
    expect(createHash('sha256').update(arquivo).digest('hex')).toBe(SHA_BB10);
    expect(bb10).toMatchObject({ id: 'bb10', n: 451, unidadeMm: 0.01 });
  });
});

describe('mapa do BB-10 tigela lisa', () => {
  const r = (i: number, n: number) => Math.hypot(bb10.origemMm + (i % n), bb10.origemMm + Math.floor(i / n)); // passo de 1 mm
  const a = decodificar(bb10), b = decodificar(liso), p = perfilBb10();

  it('regerar a partir do mapa do BB-10 dá exatamente o arquivo gravado', () => {
    expect(gerarAlturasBb10Liso(bb10).dados).toEqual(liso);
  });
  it('mesma grade, unidade de 2 µm, id próprio, e o base64 tem 2 bytes por nó', () => {
    expect(liso).toMatchObject({ id: 'bb10-liso', n: bb10.n, passoMm: bb10.passoMm, origemMm: bb10.origemMm, unidadeMm: 0.002, sigmaMm: bb10.sigmaMm });
    expect(Buffer.from(liso.base64, 'base64').byteLength).toBe(bb10.n * bb10.n * 2);
  });
  it('fora da tigela (r ≥ 162,06 mm: vinco de 70°, parede, saídas) só difere pela quantização (≤ 5 µm)', () => {
    let max = 0;
    for (let i = 0; i < a.length; i++) if (r(i, bb10.n) >= ANEIS_BB10[4]!.r) max = Math.max(max, Math.abs(a[i]! - b[i]!));
    expect(max).toBeLessThanOrEqual(0.005);
  });
  it('na tigela (r < 157,5 mm) o nó é o perfil, a ≤ 1 µm (quantização de 2 µm)', () => {
    let max = 0;
    for (let i = 0; i < b.length; i++) {
      const raio = r(i, bb10.n);
      if (raio <= ANEIS_BB10[4]!.r - FAIXA_EMENDA_MM) max = Math.max(max, Math.abs(b[i]! - avaliarPerfil(p, raio).z));
    }
    expect(max).toBeLessThanOrEqual(0.001 + 1e-9);
  });
  it('a emenda de 4,5 mm antes do vinco fica entre o perfil e o mapa do BB-10 (mistura, sem passar de nenhum dos dois)', () => {
    let nos = 0, fora = 0;
    for (let i = 0; i < b.length; i++) {
      const raio = r(i, bb10.n);
      if (raio <= ANEIS_BB10[4]!.r - FAIXA_EMENDA_MM || raio >= ANEIS_BB10[4]!.r) continue;
      const z = avaliarPerfil(p, raio).z;
      nos++;
      if (b[i]! < Math.min(z, a[i]!) - 0.003 || b[i]! > Math.max(z, a[i]!) + 0.003) fora++;
    }
    expect(nos).toBeGreaterThan(4000);
    expect(fora).toBe(0);
  });
  it('os 5 anéis do dump: o mapa liso passa a ≤ 110 µm dos anéis 1–4 (o 5º fica no desfoque do vinco), em z = 0 por interpolação linear entre nós', () => {
    const n = bb10.n, h = (x: number) => {
      const i = Math.floor(x - bb10.origemMm), f = x - bb10.origemMm - i, o = Math.round(0 - bb10.origemMm) * n;
      return b[o + i]! * (1 - f) + b[o + i + 1]! * f;
    };
    for (const an of ANEIS_BB10.slice(0, 4)) expect(Math.abs(h(an.r) - an.y)).toBeLessThanOrEqual(0.11);
  });
});
