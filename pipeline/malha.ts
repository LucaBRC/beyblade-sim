// claude---(pipeline-malhas)
// Leitura de OBJ/STL e transformações simples de malha. Unidade: a do arquivo (mm).

export interface Malha {
  readonly nome: string;
  /** 9 números por triângulo: x0,y0,z0,x1,y1,z1,x2,y2,z2 */
  readonly triangulos: Float64Array;
}

export type Ponto = readonly [number, number, number];

/** Resolve um índice de face do OBJ (1-based, ou negativo relativo ao fim) para 0-based. */
function indiceVertice(token: string, total: number, linha: number): number {
  const bruto = Number.parseInt(token.split('/')[0] ?? '', 10);
  const i = bruto < 0 ? total + bruto : bruto - 1;
  if (!Number.isInteger(bruto) || bruto === 0 || i < 0 || i >= total) {
    throw new Error(`OBJ linha ${linha}: índice de vértice inválido "${token}" (há ${total} vértices)`);
  }
  return i;
}

/** Uma Malha por `o` (ou por `g`, se o arquivo não tiver nenhum `o`). Objetos sem faces são descartados. */
export function lerObj(texto: string): Malha[] {
  const marca = /^o\s/m.test(texto) ? 'o' : 'g';
  const v: number[] = [];
  const grupos: { nome: string; tri: number[] }[] = [];
  let atual: { nome: string; tri: number[] } | null = null;
  const linhas = texto.split(/\r?\n/);
  for (let n = 0; n < linhas.length; n++) {
    const p = linhas[n]!.trim().split(/\s+/);
    const cmd = p[0];
    if (cmd === 'v') {
      v.push(Number(p[1]), Number(p[2]), Number(p[3]));
    } else if (cmd === marca) {
      atual = { nome: p.slice(1).join(' '), tri: [] };
      grupos.push(atual);
    } else if (cmd === 'f') {
      if (!atual) {
        atual = { nome: '', tri: [] };
        grupos.push(atual);
      }
      const idx = p.slice(1).map((t) => indiceVertice(t, v.length / 3, n + 1));
      if (idx.length < 3) throw new Error(`OBJ linha ${n + 1}: face com menos de 3 vértices`);
      for (let k = 1; k + 1 < idx.length; k++) {
        for (const i of [idx[0]!, idx[k]!, idx[k + 1]!]) atual.tri.push(v[3 * i]!, v[3 * i + 1]!, v[3 * i + 2]!);
      }
    }
  }
  return grupos.filter((g) => g.tri.length > 0).map((g) => ({ nome: g.nome, triangulos: Float64Array.from(g.tri) }));
}

/** STL binário (84 + 50·n bytes) ou ASCII. */
export function lerStl(bytes: Uint8Array): Malha {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.byteLength >= 84 && 84 + 50 * dv.getUint32(80, true) === bytes.byteLength) {
    const n = dv.getUint32(80, true);
    const tri = new Float64Array(9 * n);
    for (let t = 0; t < n; t++) {
      for (let k = 0; k < 9; k++) tri[9 * t + k] = dv.getFloat32(84 + 50 * t + 12 + 4 * k, true);
    }
    return { nome: 'stl', triangulos: tri };
  }
  const texto = new TextDecoder().decode(bytes);
  const nome = /^\s*solid[ \t]*([^\r\n]*)/.exec(texto)?.[1]?.trim() ?? '';
  const coords = [...texto.matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)].flatMap((m) => [Number(m[1]), Number(m[2]), Number(m[3])]);
  if (coords.length === 0 || coords.length % 9 !== 0) throw new Error('STL ASCII inválido: vértices não formam triângulos');
  return { nome, triangulos: Float64Array.from(coords) };
}

/** Aplica fn a cada vértice (não altera a original). Se fn espelhar, inverta o winding à parte. */
export function transformar(m: Malha, fn: (x: number, y: number, z: number) => Ponto): Malha {
  const t = new Float64Array(m.triangulos.length);
  for (let i = 0; i < t.length; i += 3) {
    const [x, y, z] = fn(m.triangulos[i]!, m.triangulos[i + 1]!, m.triangulos[i + 2]!);
    t[i] = x;
    t[i + 1] = y;
    t[i + 2] = z;
  }
  return { nome: m.nome, triangulos: t };
}

export function limites(tri: Float64Array): { min: Ponto; max: Ponto } {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < tri.length; i++) {
    const k = i % 3;
    min[k] = Math.min(min[k]!, tri[i]!);
    max[k] = Math.max(max[k]!, tri[i]!);
  }
  return { min: min as unknown as Ponto, max: max as unknown as Ponto };
}

/** Centra x e z pelo centro da caixa e apoia a base em y = 0 (só translação, sem espelhar). */
export function recentrar(m: Malha): Malha {
  const { min, max } = limites(m.triangulos);
  return transformar(m, (x, y, z) => [x - (min[0] + max[0]) / 2, y - min[1], z - (min[2] + max[2]) / 2]);
}

/** Concatena os triângulos de várias malhas. */
export function juntar(malhas: readonly Malha[]): Float64Array {
  const out = new Float64Array(malhas.reduce((s, m) => s + m.triangulos.length, 0));
  let o = 0;
  for (const m of malhas) {
    out.set(m.triangulos, o);
    o += m.triangulos.length;
  }
  return out;
}
