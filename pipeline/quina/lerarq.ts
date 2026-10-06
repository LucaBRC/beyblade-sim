// claude---(assets-medida)
// Lê um arquivo de malha do acervo (STL ou 3MF) e devolve os triângulos (unidade do arquivo). Só medição.
import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { lerStl } from '../malha.ts';

/** Entradas de um zip (método 0 ou 8), pelo diretório central; entende zip64 (campos 0xFFFFFFFF vão para o extra 0x0001). */
function entradasZip(b: Buffer): Map<string, Buffer> {
  let e = b.length - 22;
  while (e >= 0 && b.readUInt32LE(e) !== 0x06054b50) e--;
  let n = b.readUInt16LE(e + 10);
  let p = b.readUInt32LE(e + 16);
  if (p === 0xffffffff && b.readUInt32LE(e - 20) === 0x07064b50) {
    const z = Number(b.readBigUInt64LE(e - 20 + 8));
    n = Number(b.readBigUInt64LE(z + 32));
    p = Number(b.readBigUInt64LE(z + 48));
  }
  const m = new Map<string, Buffer>();
  for (let i = 0; i < n; i++) {
    const metodo = b.readUInt16LE(p + 10), nomeLen = b.readUInt16LE(p + 28);
    let tam = b.readUInt32LE(p + 20), tamOrig = b.readUInt32LE(p + 24), local = b.readUInt32LE(p + 42);
    const extra = b.readUInt16LE(p + 30), com = b.readUInt16LE(p + 32);
    const nome = b.toString('utf8', p + 46, p + 46 + nomeLen);
    for (let q = p + 46 + nomeLen; q < p + 46 + nomeLen + extra; q += 4 + b.readUInt16LE(q + 2)) {
      if (b.readUInt16LE(q) !== 0x0001) continue;
      let o = q + 4;
      if (tamOrig === 0xffffffff) { tamOrig = Number(b.readBigUInt64LE(o)); o += 8; }
      if (tam === 0xffffffff) { tam = Number(b.readBigUInt64LE(o)); o += 8; }
      if (local === 0xffffffff) local = Number(b.readBigUInt64LE(o));
    }
    const ini = local + 30 + b.readUInt16LE(local + 26) + b.readUInt16LE(local + 28);
    const dados = b.subarray(ini, ini + tam);
    m.set(nome, metodo === 8 ? inflateRawSync(dados) : dados);
    p += 46 + nomeLen + extra + com;
  }
  return m;
}

/** Texto dos arquivos .model de um 3MF. */
export function modelos3mf(b: Buffer): { nome: string; xml: string }[] {
  return [...entradasZip(b)].filter(([nome]) => /\.model$/i.test(nome)).map(([nome, d]) => ({ nome, xml: d.toString('utf8') }));
}

/** 3MF: todos os objetos de malha somados, sem aplicar a transformação de `build` (a relatar à parte). */
function ler3mf(b: Buffer): Float64Array {
  const tris: number[] = [];
  for (const { xml } of modelos3mf(b)) {
    for (const obj of xml.matchAll(/<object\b[^>]*>([\s\S]*?)<\/object>/g)) {
      const v = [
        ...obj[1]!.matchAll(/<vertex\b[^>]*?\bx="([^"]+)"[^>]*?\by="([^"]+)"[^>]*?\bz="([^"]+)"/g)
      ].map((m) => [Number(m[1]), Number(m[2]), Number(m[3])] as const);
      for (
        const t of obj[1]!.matchAll(/<triangle\b[^>]*?\bv1="(\d+)"[^>]*?\bv2="(\d+)"[^>]*?\bv3="(\d+)"/g)
      ) for (let k = 1; k <= 3; k++) tris.push(...v[Number(t[k])]!);
    }
  }
  return Float64Array.from(tris);
}

export function lerMalhaDoAcervo(caminho: string): Float64Array {
  const b = readFileSync(caminho);
  return /\.3mf$/i.test(caminho) ? ler3mf(b) : lerStl(b).triangulos;
}
