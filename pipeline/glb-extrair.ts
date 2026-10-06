// claude---(oficina-visual)
// Um glb só com uma raiz de outro glb: o nó com os filhos, as malhas, os materiais, as texturas e só os bytes que eles usam.
// Mexe só no JSON e no BIN (como glb.ts), sem reimportar no Blender, que poderia mexer em material e textura. A translação
// da raiz volta a zero: a peça fica no quadro da geometria da física (o mesmo de `pilhaDoBey(bey)[categoria]` somado depois).
import { gravarGlb } from './glb.ts';
import type { Glb, Gltf } from './glb.ts';

type Cru = Record<string, unknown>;
const lista = (j: Gltf, chave: string): Cru[] => (j[chave] as Cru[] | undefined) ?? [];

/** Troca os `index` de todo `...Texture` (baseColorTexture, normalTexture, extensões) pelo mapa. */
function remapearTexturas(o: unknown, mapa: Map<number, number>): void {
  if (o === null || typeof o !== 'object') return;
  for (const [k, v] of Object.entries(o as Cru)) {
    if (
      k.endsWith('Texture') && v !== null && typeof v === 'object' && typeof (v as Cru).index === 'number'
    ) (v as Cru).index = mapa.get((v as Cru).index as number)!;
    else remapearTexturas(v, mapa);
  }
}

function indicesDeTexturas(o: unknown, saida: Set<number>): void {
  if (o === null || typeof o !== 'object') return;
  for (const [k, v] of Object.entries(o as Cru)) {
    if (k.endsWith('Texture') && v !== null && typeof v === 'object' && typeof (v as Cru).index === 'number') saida.add((v as Cru).index as number);
    else indicesDeTexturas(v, saida);
  }
}

/** Mapa antigo → novo, na ordem de aparição, de um conjunto de índices. */
const renumerar = (usados: Iterable<number>): { ordem: number[]; mapa: Map<number, number> } => {
  const ordem = [...new Set(usados)].sort((a, b) => a - b);
  return { ordem, mapa: new Map(ordem.map((v, i) => [v, i])) };
};

export function extrairRaiz(g: Glb, nome: string): Glb {
  const j = JSON.parse(JSON.stringify(g.json)) as Gltf;
  const cena = j.scenes[j.scene ?? 0]!;
  const raiz = cena.nodes.find((i) => j.nodes[i]!.name === nome);
  if (raiz === undefined) throw new Error(`glb: sem a raiz '${nome}'`);
  const nos: number[] = [], visitar = (i: number): void => { nos.push(i); for (const f of j.nodes[i]!.children ?? []) visitar(f); };
  visitar(raiz);
  const n = renumerar(nos), malhasUsadas = renumerar(nos.flatMap((i) => (j.nodes[i]!.mesh === undefined ? [] : [j.nodes[i]!.mesh!])));
  const prims = [...malhasUsadas.ordem].flatMap((m) => j.meshes[m]!.primitives as unknown as Cru[]);
  const mats = renumerar(prims.flatMap((p) => (typeof p.material === 'number' ? [p.material] : [])));
  const matsCru = lista(j, 'materials'), texUsadas = new Set<number>();
  for (const m of mats.ordem) indicesDeTexturas(matsCru[m], texUsadas);
  const tex = renumerar(texUsadas), texCru = lista(j, 'textures');
  const imgs = renumerar([...tex.ordem].flatMap((t) => (typeof texCru[t]!.source === 'number' ? [texCru[t]!.source as number] : [])));
  const sams = renumerar([...tex.ordem].flatMap((t) => (typeof texCru[t]!.sampler === 'number' ? [texCru[t]!.sampler as number] : [])));
  const accs = renumerar(
    prims.flatMap((p) => [...Object.values(p.attributes as Record<string, number>), ...(typeof p.indices === 'number' ? [p.indices] : [])])
  );
  const accCru = lista(j, 'accessors'), imgCru = lista(j, 'images'), bvCru = lista(j, 'bufferViews');
  const bvs = renumerar([
    ...accs.ordem.map((a) => accCru[a]!.bufferView as number),
    ...imgs.ordem.flatMap((i) => (typeof imgCru[i]!.bufferView === 'number' ? [imgCru[i]!.bufferView as number] : [])),
  ]);
  // BIN novo: cada bufferView usado, alinhado a 4 bytes
  const partes: Buffer[] = [];
  let corte = 0;
  const novosBv = bvs.ordem.map((b) => {
    const v = bvCru[b]!, ini = (v.byteOffset as number | undefined) ?? 0, tam = v.byteLength as number;
    const bytes = g.bin!.subarray(ini, ini + tam), pad = (4 - (tam % 4)) % 4;
    partes.push(bytes, Buffer.alloc(pad));
    const novo = { ...v, buffer: 0, byteOffset: corte };
    corte += tam + pad;
    return novo;
  });
  const out: Cru = { asset: j.asset, scene: 0, scenes: [{ nodes: [n.mapa.get(raiz)!] }] };
  for (const k of ['extensionsUsed', 'extensionsRequired']) if (j[k] !== undefined) out[k] = j[k];
  out.nodes = n.ordem.map((i) => {
    const no = { ...j.nodes[i]! } as Cru;
    if (no.mesh !== undefined) no.mesh = malhasUsadas.mapa.get(no.mesh as number);
    if (Array.isArray(no.children)) no.children = (no.children as number[]).map((f) => n.mapa.get(f)!);
    if (i === raiz) delete no.translation;
    return no;
  });
  out.meshes = malhasUsadas.ordem.map((m) => ({
    ...j.meshes[m]!,
    primitives: (j.meshes[m]!.primitives as unknown as Cru[]).map((p) => ({
      ...p,
      attributes: Object.fromEntries(Object.entries(p.attributes as Record<string, number>).map(([k, a]) => [k, accs.mapa.get(a)!])),
      ...(typeof p.indices === 'number' ? { indices: accs.mapa.get(p.indices)! } : {}),
      ...(typeof p.material === 'number' ? { material: mats.mapa.get(p.material)! } : {}),
    })),
  }));
  out.accessors = accs.ordem.map((a) => ({ ...accCru[a]!, bufferView: bvs.mapa.get(accCru[a]!.bufferView as number)! }));
  const matsNovos = mats.ordem.map((m) => JSON.parse(JSON.stringify(matsCru[m])) as Cru);
  for (const m of matsNovos) remapearTexturas(m, tex.mapa);
  out.materials = matsNovos;
  if (tex.ordem.length > 0) {
    out.textures = tex.ordem.map(
      (t) => (
        {
          ...texCru[t]!, ...(typeof texCru[t]!.source === 'number' ? { source: imgs.mapa.get(texCru[t]!.source as number)! } : {}),
          ...(typeof texCru[t]!.sampler === 'number' ? { sampler: sams.mapa.get(texCru[t]!.sampler as number)! } : {})
        }
      )
    );
    out.images = imgs.ordem.map(
      (i) => ({ ...imgCru[i]!, ...(typeof imgCru[i]!.bufferView === 'number' ? { bufferView: bvs.mapa.get(imgCru[i]!.bufferView as number)! } : {}) })
    );
    if (sams.ordem.length > 0) out.samplers = sams.ordem.map((s) => lista(j, 'samplers')[s]!);
  }
  out.bufferViews = novosBv;
  const bin = Buffer.concat(partes);
  out.buffers = [{ byteLength: bin.length }];
  return { json: out as unknown as Gltf, bin };
}

export function glbDaRaiz(g: Glb, nome: string): Buffer { return gravarGlb(extrairRaiz(g, nome)); }
