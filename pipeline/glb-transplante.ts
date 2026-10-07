// claude---(modos-malhas)
// Troca a malha de um nó raiz de um glb pela do nó de mesmo nome em outro glb (a mesma peça em outra pose): copia os acessores da primitiva-base do
// doador (atributos e índices) para o BIN do alvo e põe o material da primitiva-base do alvo. A translação e o resto do alvo não mudam.
import { gravarGlb, lerGlb, raizes } from './glb.ts';
import type { Gltf } from './glb.ts';

interface Acessor { bufferView?: number; byteOffset?: number; componentType: number; count: number; type: string; [k: string]: unknown }
interface Vista { buffer: number; byteOffset?: number; byteLength: number; byteStride?: number; target?: number }
interface Primitiva { attributes: Record<string, number>; indices?: number; material?: number; mode?: number }
type Json = Gltf & { accessors: Acessor[]; bufferViews: Vista[]; meshes: { primitives: Primitiva[] }[]; buffers: { byteLength: number }[] };

const BYTES: Readonly<Record<number, number>> = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const COMPONENTES: Readonly<Record<string, number>> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

/** O glb `alvo` com a malha do nó raiz `no` trocada pela primitiva-base do mesmo nó em `doador` (com o material do alvo); erro se faltar o nó. */
export function trocarMalha(alvo: Buffer, doador: Buffer, no: string): Buffer {
  const a = lerGlb(alvo), d = lerGlb(doador);
  const na = raizes(a.json).get(no), nd = raizes(d.json).get(no);
  if (na?.mesh === undefined || nd?.mesh === undefined) throw new Error(`nó raiz '${no}' sem malha no alvo ou no doador`);
  if (!a.bin || !d.bin) throw new Error('glb sem BIN');
  const ja = a.json as Json, jd = d.json as Json, binD = d.bin;
  const partes: Buffer[] = [a.bin];
  let fim = a.bin.length;
  const copiar = (i: number, alvoDaVista: number): number => {
    const ac = jd.accessors[i]!, v = jd.bufferViews[ac.bufferView!]!;
    const elemento = BYTES[ac.componentType]! * COMPONENTES[ac.type]!, n = ac.count * elemento;
    if (v.byteStride && v.byteStride !== elemento) throw new Error(`acessor ${i} do doador é entrelaçado`);
    const ini = (v.byteOffset ?? 0) + (ac.byteOffset ?? 0), pad = (4 - (fim % 4)) % 4;
    partes.push(Buffer.alloc(pad), binD.subarray(ini, ini + n));
    ja.bufferViews.push({ buffer: 0, byteOffset: fim + pad, byteLength: n, target: alvoDaVista });
    fim += pad + n;
    ja.accessors.push({ ...ac, bufferView: ja.bufferViews.length - 1, byteOffset: 0 });
    return ja.accessors.length - 1;
  };
  const base = jd.meshes[nd.mesh]!.primitives[0]!;
  const p: Primitiva = { attributes: Object.fromEntries(Object.entries(base.attributes).map(([k, i]) => [k, copiar(i, 34962)])) };
  if (base.indices !== undefined) p.indices = copiar(base.indices, 34963);
  if (base.mode !== undefined) p.mode = base.mode;
  const material = ja.meshes[na.mesh]!.primitives[0]!.material;
  if (material !== undefined) p.material = material;
  ja.meshes.push({ ...ja.meshes[na.mesh]!, primitives: [p] });
  na.mesh = ja.meshes.length - 1;
  const bin = Buffer.concat(partes);
  ja.buffers[0]!.byteLength = bin.length;
  return gravarGlb({ json: ja, bin });
}
