// claude---(assets-medida)
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { crc32, deflateRawSync, inflateSync } from 'node:zlib';
import { describe, it, expect } from 'vitest';
import { corpos } from '../../pipeline/quina/componentes.ts';
import { anel, mediana, perfil, resumir } from '../../pipeline/quina/estadio-assets.ts';
import { compararYR, paresYR } from '../../pipeline/quina/identidade.ts';
import { lerMalhaDoAcervo, modelos3mf } from '../../pipeline/quina/lerarq.ts';
import { planaridade } from '../../pipeline/quina/plano.ts';
import { pngRgb } from '../../pipeline/quina/png.ts';
import { verticesUnicos } from '../../pipeline/quina/vertices.ts';
import { perfilSintetico, revolver } from './quina-malha.ts';

/** Tetraedro de volume 1/6 com as normais para fora, deslocado por (dx, dy, dz). */
const tetra = (dx: number, dy = 0, dz = 0): number[] => {
  const A = [0, 0, 0], B = [1, 0, 0], C = [0, 1, 0], D = [0, 0, 1];
  return [A, C, B, A, B, D, A, D, C, B, C, D].flatMap((p) => [p[0]! + dx, p[1]! + dy, p[2]! + dz]);
};

describe('corpos', () => {
  it('dois tetraedros disjuntos dão 2 corpos de volume 1/6 e 4 triângulos', () => {
    const c = corpos(Float64Array.from([...tetra(0), ...tetra(5, 5, 5)]));
    expect(c).toHaveLength(2);
    for (const b of c) {
      expect(b.nTri).toBe(4);
      expect(b.volume).toBeCloseTo(1 / 6, 12);
    }
  });
  it('dois tetraedros que dividem um vértice são um corpo só', () => {
    expect(corpos(Float64Array.from([...tetra(0), ...tetra(1, 0, 0)]))).toHaveLength(1);
  });
  it('a caixa de cada corpo é a dele', () => {
    const c = corpos(Float64Array.from([...tetra(0), ...tetra(10, 0, 0)])).sort((a, b) => a.min[0] - b.min[0]);
    expect(c[1]!.min[0]).toBe(10);
    expect(c[1]!.max[0]).toBe(11);
  });
});

// ---- zip mínimo (um arquivo, deflate), com e sem zip64 ----
const u16 = (n: number) => Buffer.from([n & 255, (n >> 8) & 255]);
const u32 = (n: number) => { const b = Buffer.alloc(4); b.writeUInt32LE(n >>> 0); return b; };
const u64 = (n: number) => { const b = Buffer.alloc(8); b.writeBigUInt64LE(BigInt(n)); return b; };
function zip(nome: string, texto: string, zip64: boolean): Buffer {
  const dados = deflateRawSync(Buffer.from(texto));
  const nm = Buffer.from(nome);
  const local = Buffer.concat(
    [u32(0x04034b50), u16(20), u16(0), u16(8), u16(0), u16(0), u32(0), u32(dados.length), u32(texto.length), u16(nm.length), u16(0), nm, dados]
  );
  const extra = zip64 ? Buffer.concat([u16(1), u16(24), u64(texto.length), u64(dados.length), u64(0)]) : Buffer.alloc(0);
  const central = Buffer.concat(
    [
      u32(0x02014b50), u16(45), u16(45), u16(0), u16(8), u16(0), u16(0), u32(0), u32(zip64 ? 0xffffffff : dados.length), u32(zip64 ? 0xffffffff : texto.length),
      u16(nm.length), u16(extra.length), u16(0), u16(0), u16(0), u32(0), u32(zip64 ? 0xffffffff : 0), nm, extra
    ]
  );
  const cd = local.length;
  if (!zip64) return Buffer.concat([local, central, u32(0x06054b50), u16(0), u16(0), u16(1), u16(1), u32(central.length), u32(cd), u16(0)]);
  const z64 = Buffer.concat([u32(0x06064b50), u64(44), u16(45), u16(45), u32(0), u32(0), u64(1), u64(1), u64(central.length), u64(cd)]);
  const loc = Buffer.concat([u32(0x07064b50), u32(0), u64(cd + central.length), u32(1)]);
  return Buffer.concat([local, central, z64, loc, u32(0x06054b50), u16(0), u16(0), u16(0xffff), u16(0xffff), u32(0xffffffff), u32(0xffffffff), u16(0)]);
}
const MODELO = '<model unit="millimeter"><resources><object id="1"><mesh><vertices><vertex x="0" y="0" z="0"/><vertex x="2" y="0" z="0"/><vertex x="0" y="3" z="0"/></vertices><triangles><triangle v1="0" v2="1" v3="2"/></triangles></mesh></object></resources></model>';

describe('3MF', () => {
  for (const z64 of [false, true]) {
    it(`lê o modelo de um zip ${z64 ? 'zip64' : 'comum'}`, () => {
      const dir = mkdtempSync(join(tmpdir(), 'mf-'));
      try {
        const p = join(dir, 'a.3mf');
        writeFileSync(p, zip('3D/3dmodel.model', MODELO, z64));
        expect(modelos3mf(zip('3D/3dmodel.model', MODELO, z64))[0]!.xml).toBe(MODELO);
        expect([...lerMalhaDoAcervo(p)]).toEqual([0, 0, 0, 2, 0, 0, 0, 3, 0]);
      } finally { rmSync(dir, { recursive: true, force: true }); }
    });
  }
});

describe('identidade', () => {
  const tri = revolver(perfilSintetico(2, 0.5, 8), 24);
  const girado = (g: number): Float64Array => { // o mesmo sólido girado de g rad e espelhado em x
    const t = Float64Array.from(tri);
    for (let i = 0; i < t.length; i += 3) {
      const x = t[i]!, z = t[i + 2]!; t[i] = -(x * Math.cos(g) - z * Math.sin(g)); t[i + 2] = x * Math.sin(g) + z * Math.cos(g);
    }
    return t;
  };
  it('rotação e espelho não mudam a identidade', () => {
    const r = compararYR(tri, girado(0.37));
    expect(r.fracao).toBe(1);
    expect(r.max).toBeLessThan(1e-9);
  });
  it('um vértice deslocado 0,3 mm em y aparece como pior distância ≈ 0,3', () => {
    const t = Float64Array.from(tri);
    t[1] = t[1]! + 0.3;
    const r = compararYR(tri, t);
    expect(r.max).toBeGreaterThan(0.25);
    expect(r.max).toBeLessThan(0.31);
    expect(r.fracao).toBeLessThan(1);
  });
  it('paresYR com o eixo em z: y é a altura acima do mais baixo, r em torno do eixo', () => {
    const p = paresYR(Float64Array.from([3, 4, 1, 0, 0, 5, 0, 0, 1]), 2);
    expect(p).toEqual([[0, 5], [4, 0], [0, 0]]);
  });
});

describe('planaridade', () => {
  const v = (f: (x: number, z: number) => number) => {
    const t: number[] = [];
    for (let x = -2; x <= 2; x += 0.5) for (let z = -2; z <= 2; z += 0.5) if (Math.hypot(x, z) < 2) t.push(
      x, f(x, z), z, x + 0.01, f(x + 0.01, z), z, x, f(x, z + 0.01), z + 0.01
    );
    return verticesUnicos(Float64Array.from(t), 'origem').v;
  };
  it('plano inclinado: inclinação certa e resíduo nulo', () => {
    const p = planaridade(v((x) => 0.2 + 0.05 * x), 2.5, 5)!;
    expect(p.inclinacao).toBeCloseTo((Math.atan(0.05) * 180) / Math.PI, 3);
    expect(p.rms).toBeLessThan(1e-9);
  });
  it('relevo de 0,2 mm dá resíduo da ordem do relevo', () => {
    const p = planaridade(v((x, z) => 0.2 * Math.sin(5 * x + 3 * z) ** 2), 2.5, 5)!;
    expect(p.rms).toBeGreaterThan(0.03);
    expect(p.yMax).toBeLessThanOrEqual(0.2 + 1e-9);
  });
  it('poucos vértices: null', () => expect(planaridade([], 2)).toBeNull());
});

describe('estádio: perfil e paredes', () => {
  const n = 451, orig = -225;
  const alt = new Float64Array(n * n);
  for (let iz = 0; iz < n; iz++) for (let ix = 0; ix < n; ix++) {
    const x = orig + ix, z = orig + iz, r = Math.hypot(x, z), g = ((Math.atan2(z, x) * 180) / Math.PI + 360) % 360;
    alt[iz * n + ix] = r < 160 ? 5 + (r * r) / 600 : r < 175 && ((g + 20) % 120) < 60 ? 80 : r < 175 ? 40 : 0;
  }
  it('a mediana dos azimutes é a tigela, sem as paredes', () => {
    const p = perfil(alt, [0, 60, 120]);
    expect(p[0]).toBeCloseTo(5, 6);
    expect(p[1]).toBeCloseTo(5 + 3600 / 600, 1);
    expect(p[2]).toBeCloseTo(5 + 14400 / 600, 0);
    expect(mediana([3, 1, 2])).toBe(2);
    expect(anel(alt, 60, 90)).toHaveLength(4);
  });
  it('conta 3 paredes de 60° e acha o raio de fora', () => {
    const r = resumir(alt, 168);
    expect(r.arcos).toHaveLength(3);
    for (const [a, b] of r.arcos) expect(b - a).toBeGreaterThanOrEqual(58);
    expect(r.alturaParede).toBeCloseTo(80, 9);
    expect(r.raioFora).toBeGreaterThanOrEqual(174);
    expect(r.raioFora).toBeLessThan(177);
  });
});

describe('png', () => {
  it('assinatura, blocos com CRC e pixels de volta', () => {
    const rgb = Uint8Array.from([255, 0, 0, 0, 255, 0, 0, 0, 255, 10, 20, 30]);
    const b = pngRgb(2, 2, rgb);
    expect([...b.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    let o = 8;
    const tipos: string[] = [];
    let cru = Buffer.alloc(0);
    while (o < b.length) {
      const len = b.readUInt32BE(o), tipo = b.toString('latin1', o + 4, o + 8), dados = b.subarray(o + 8, o + 8 + len);
      expect(b.readUInt32BE(o + 8 + len)).toBe(crc32(Buffer.concat([Buffer.from(tipo, 'latin1'), dados])));
      tipos.push(tipo);
      if (tipo === 'IHDR') { expect(dados.readUInt32BE(0)).toBe(2); expect(dados.readUInt32BE(4)).toBe(2); }
      if (tipo === 'IDAT') cru = inflateSync(dados);
      o += 12 + len;
    }
    expect(tipos).toEqual(['IHDR', 'IDAT', 'IEND']);
    expect([...cru]).toEqual([0, 255, 0, 0, 0, 255, 0, 0, 0, 0, 255, 10, 20, 30]);
  });
});
