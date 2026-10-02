// claude---(pipeline-malhas)
import { describe, it, expect } from 'vitest';
import { lerObj, lerStl, transformar, limites, juntar, recentrar } from '../../pipeline/malha.ts';

const OBJ = `# comentário
mtllib x.mtl
v 0 0 0
v 1 0 0
v 1 1 0
v 0 1 0
v 0 0 1
v 1 0 1
v 0 0 2
o quadrado
usemtl a
f 1 2 3 4
o triangulos
f -4/1/1 -3//2 -2/3
f 5/1/1 6/2/2 7/3/3
g ignorado
f 1//1 2//1 5//1
`;

describe('lerObj', () => {
  const malhas = lerObj(OBJ);

  it('uma malha por objeto, na ordem do arquivo', () => {
    expect(malhas.map((m) => m.nome)).toEqual(['quadrado', 'triangulos']);
  });

  it('quad vira leque de 2 triângulos', () => {
    const q = malhas[0]!;
    expect(q.triangulos).toHaveLength(18);
    expect(Array.from(q.triangulos)).toEqual([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0]);
  });

  it('índices negativos, v/vt, v//vn e v/vt/vn', () => {
    const t = malhas[1]!;
    expect(t.triangulos).toHaveLength(27);
    // -4,-3,-2 com 7 vértices lidos = 4,5,6 -> (0,1,0) (0,0,1) (1,0,1)
    expect(Array.from(t.triangulos.slice(0, 9))).toEqual([0, 1, 0, 0, 0, 1, 1, 0, 1]);
    expect(Array.from(t.triangulos.slice(9, 18))).toEqual([0, 0, 1, 1, 0, 1, 0, 0, 2]);
    // 'g' é ignorado quando há 'o'
    expect(Array.from(t.triangulos.slice(18, 27))).toEqual([0, 0, 0, 1, 0, 0, 0, 0, 1]);
  });

  it('usa g quando não há o', () => {
    const r = lerObj('v 0 0 0\nv 1 0 0\nv 0 1 0\ng a\nf 1 2 3\ng b\nf 3 2 1\n');
    expect(r.map((m) => m.nome)).toEqual(['a', 'b']);
  });

  it('índice fora do intervalo lança erro', () => {
    expect(() => lerObj('v 0 0 0\no x\nf 1 2 3\n')).toThrow('índice');
  });
});

describe('lerStl', () => {
  it('ASCII', () => {
    const txt = `solid peca
  facet normal 0 0 1
    outer loop
      vertex 0 0 0
      vertex 1 0 0
      vertex 0 1 0
    endloop
  endfacet
  facet normal 0 0 1
    outer loop
      vertex 1e0 0 0
      vertex 1 1 0
      vertex 0 1 0
    endloop
  endfacet
endsolid peca
`;
    const m = lerStl(Buffer.from(txt));
    expect(m.nome).toBe('peca');
    expect(Array.from(m.triangulos)).toEqual([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]);
  });

  it('binário montado em memória', () => {
    const n = 2;
    const buf = new Uint8Array(84 + 50 * n);
    const dv = new DataView(buf.buffer);
    dv.setUint32(80, n, true);
    const tris = [[0, 0, 0, 2, 0, 0, 0, 3, 0], [0, 0, 1, 2, 0, 1, 0, 3, 1]];
    tris.forEach((t, i) => t.forEach((x, j) => dv.setFloat32(84 + 50 * i + 12 + 4 * j, x, true)));
    const m = lerStl(buf);
    expect(m.triangulos).toHaveLength(18);
    expect(Array.from(m.triangulos)).toEqual(tris.flat());
  });

  it('binário com cabeçalho começando em "solid" ainda é binário', () => {
    const buf = new Uint8Array(84 + 50);
    new TextEncoder().encodeInto('solid fake', buf);
    new DataView(buf.buffer).setUint32(80, 1, true);
    expect(lerStl(buf).triangulos).toHaveLength(9);
  });
});

describe('utilitários', () => {
  const m = { nome: 'm', triangulos: new Float64Array([0, 0, 0, 2, 0, 0, 0, 4, 6]) };

  it('transformar não altera o original', () => {
    const t = transformar(m, (x, y, z) => [x + 1, y, z * 2]);
    expect(Array.from(t.triangulos)).toEqual([1, 0, 0, 3, 0, 0, 1, 4, 12]);
    expect(t.nome).toBe('m');
    expect(m.triangulos[0]).toBe(0);
  });

  it('limites e juntar', () => {
    expect(limites(m.triangulos)).toEqual({ min: [0, 0, 0], max: [2, 4, 6] });
    expect(juntar([m, m])).toHaveLength(18);
  });

  it('recentrar: x e z pelo centro da caixa, yMin em 0, sem espelhar', () => {
    const r = recentrar({ nome: 'm', triangulos: new Float64Array([10, 5, 20, 14, 7, 20, 10, 9, 26]) });
    expect(limites(r.triangulos)).toEqual({ min: [-2, 0, -3], max: [2, 4, 3] });
    expect(Array.from(r.triangulos.slice(0, 3))).toEqual([-2, 0, -3]);
  });
});
