// claude---(integra-modelos)
// Leitura e escrita mínimas de glb (glTF binário): o chunk JSON e o BIN como vieram. Serve para pôr um glb feito à mão
// no Blender (acervo/modelagem) na pilha da física mexendo só na translação dos nós, sem reimportar no Blender (que
// poderia mexer em material e textura).

export interface NoGltf {
  name?: string;
  mesh?: number;
  children?: number[];
  translation?: number[];
  rotation?: number[];
  scale?: number[];
}

export interface Gltf {
  scene?: number;
  scenes: { nodes: number[] }[];
  nodes: NoGltf[];
  meshes: { primitives: { attributes: { POSITION: number } }[] }[];
  accessors: { min?: number[]; max?: number[] }[];
  [outro: string]: unknown;
}

export interface Glb { json: Gltf; bin: Buffer | null }

const JSON_ = 0x4e4f534a, BIN = 0x004e4942;

export function lerGlb(b: Buffer): Glb {
  if (b.toString('latin1', 0, 4) !== 'glTF' || b.readUInt32LE(4) !== 2) throw new Error('glb: cabeçalho glTF 2 inválido');
  if (b.readUInt32LE(8) !== b.length) throw new Error('glb: tamanho do cabeçalho não bate com o arquivo');
  let json: Gltf | null = null, bin: Buffer | null = null;
  for (let p = 12; p < b.length;) {
    const n = b.readUInt32LE(p), tipo = b.readUInt32LE(p + 4);
    if (tipo === JSON_) json = JSON.parse(b.toString('utf8', p + 8, p + 8 + n)) as Gltf;
    else if (tipo === BIN) bin = b.subarray(p + 8, p + 8 + n);
    p += 8 + n;
  }
  if (!json) throw new Error('glb: sem chunk JSON');
  return { json, bin };
}

/** Chunk com o conteúdo alinhado a 4 bytes (JSON com espaço, BIN com zero, como pede a especificação). */
function chunk(tipo: number, dados: Buffer, preenche: number): Buffer {
  const pad = (4 - (dados.length % 4)) % 4;
  const cab = Buffer.alloc(8);
  cab.writeUInt32LE(dados.length + pad, 0);
  cab.writeUInt32LE(tipo, 4);
  return Buffer.concat([cab, dados, Buffer.alloc(pad, preenche)]);
}

export function gravarGlb(g: Glb): Buffer {
  const partes = [chunk(JSON_, Buffer.from(JSON.stringify(g.json), 'utf8'), 0x20)];
  if (g.bin) partes.push(chunk(BIN, g.bin, 0));
  const cab = Buffer.alloc(12);
  cab.write('glTF', 0, 'latin1');
  cab.writeUInt32LE(2, 4);
  cab.writeUInt32LE(12 + partes.reduce((s, p) => s + p.length, 0), 8);
  return Buffer.concat([cab, ...partes]);
}

/** Os nós raiz da cena padrão, por nome. */
export function raizes(j: Gltf): Map<string, NoGltf> {
  const cena = j.scenes[j.scene ?? 0];
  if (!cena) throw new Error('glb: sem cena');
  return new Map(cena.nodes.map((i) => [j.nodes[i]!.name ?? `#${i}`, j.nodes[i]!] as const));
}

/**
 * Faixa em y (m) da malha do nó e dos filhos, no quadro do nó (sem a translação dele; a dos filhos entra). Só
 * translação: rotação e escala nos filhos são erro (a pilha da física é só em y).
 */
export function faixaY(j: Gltf, no: NoGltf): [number, number] {
  let y0 = Infinity, y1 = -Infinity;
  const visitar = (n: NoGltf, dy: number): void => {
    if (n.mesh !== undefined) {
      for (const p of j.meshes[n.mesh]!.primitives) {
        const a = j.accessors[p.attributes.POSITION]!;
        y0 = Math.min(y0, a.min![1]! + dy);
        y1 = Math.max(y1, a.max![1]! + dy);
      }
    }
    for (const i of n.children ?? []) {
      const f = j.nodes[i]!;
      if (f.rotation || f.scale) throw new Error(`glb: nó-filho '${f.name}' com rotação ou escala`);
      visitar(f, dy + (f.translation?.[1] ?? 0));
    }
  };
  visitar(no, 0);
  return [y0, y1];
}
