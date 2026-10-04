// claude---(integra-modelos)
// Beys com o glb feito à mão no Blender (acervo/modelagem): o `npm run pipeline:modelos` instala estes em vez de montar a
// partir do dump. Os nós raiz têm o id das peças (o do manifesto); a instalação só põe a translação de cada um na pilha da
// física (manifesto-bey.ts), sem tocar em malha, material ou textura. Nó-filho (mw-cosmic-frame...) vai junto com o pai.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from './fontes.ts';
import { faixaY, gravarGlb, lerGlb, raizes } from './glb.ts'; // claude---(integra-stl) faixaY
import type { Gltf } from './glb.ts';
import { manifestoDoBey } from './manifesto-bey.ts';

/** id do bey → glb no acervo (relativo a ele). */
export const MODELOS_PRONTOS: Readonly<Record<string, string>> = {
  'diablo-nemesis-x-d': 'modelagem/diablo-stl/diablo-nemesis-x-d.glb', // claude---(integra-stl) o do STL do dono
  'big-bang-pegasis-f-d': 'modelagem/polidos/big-bang-pegasis-f-d.glb',
  'sol-blaze-v145as': 'modelagem/sol-blaze/sol-blaze-v145as.glb',
  'l-drago-destroy-f-s': 'modelagem/l-drago-destroy/l-drago-destroy-f-s.glb', // claude---(integra-stl) o modo Ataque
  'evil-befall-uw145ewd': 'modelagem/evil-befall-uw145ewd/evil-befall-uw145ewd.glb', // claude---(assets-l1a) peças separadas do STL do dono, pintadas pelas fotos
  'grand-cetus-wd145rs': 'modelagem/grand-cetus-wd145rs/grand-cetus-wd145rs.glb', // claude---(assets-l1a)
  'fang-leone-130w2d': 'modelagem/fang-leone-130w2d/fang-leone-130w2d.glb', // claude---(assets-l1a)
};

/**
 * claude---(integra-stl) Nós-filho que a física trata como peça (bey → peça → nome do nó): a roda 4D do L-Drago Destroy é
 * frame + core num nó só no glb, e duas peças na física (o core no lugar da clear wheel). Cada um vira um nó raiz com o id da
 * peça, e o nó da malha vai dentro dele, descido para o fundo da malha ficar em 0 (o quadro da peça, como o STL de física).
 */
export const NOS_DESMONTADOS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  'l-drago-destroy-f-s': { 'mw-l-drago-destroy': 'mw-l-drago-destroy-frame', 'cw-l-drago-destroy': 'mw-l-drago-destroy-core' },
};

/** claude---(integra-stl) Tira os nós de NOS_DESMONTADOS dos pais e põe cada um num nó raiz novo; pai que fica vazio sai da cena. */
function desmontar(j: Gltf, mapa: Readonly<Record<string, string>>): void {
  const cena = j.scenes[j.scene ?? 0]!;
  for (const [peca, nome] of Object.entries(mapa)) {
    const i = j.nodes.findIndex((n) => n.name === nome);
    if (i < 0) throw new Error(`glb: sem o nó '${nome}'`);
    const pai = j.nodes.find((n) => n.children?.includes(i));
    if (pai) pai.children = pai.children!.filter((c) => c !== i);
    const no = j.nodes[i]!;
    no.translation = [0, -faixaY(j, no)[0], 0];
    cena.nodes = cena.nodes.filter((r) => r !== i && !(pai !== undefined && j.nodes[r] === pai && pai.mesh === undefined && pai.children!.length === 0));
    j.nodes.push({ name: peca, children: [i] });
    cena.nodes.push(j.nodes.length - 1);
  }
}

/** O glb pronto com x = z = 0 e y = dyM em cada nó raiz; erro se os nós raiz não forem as peças do manifesto. */
export function glbNaPilha(bey: string): Buffer {
  const rel = MODELOS_PRONTOS[bey];
  if (!rel) throw new Error(`${bey}: sem glb pronto em MODELOS_PRONTOS`);
  const glb = lerGlb(readFileSync(join(ACERVO, rel)));
  if (NOS_DESMONTADOS[bey]) desmontar(glb.json, NOS_DESMONTADOS[bey]); // claude---(integra-stl)
  const nos = raizes(glb.json);
  const pecas = manifestoDoBey(bey).pecas;
  const esperado = pecas.map((p) => p.id).sort(), achado = [...nos.keys()].sort();
  if (esperado.join() !== achado.join()) throw new Error(`${bey}: nós raiz ${achado.join(', ')} ≠ peças ${esperado.join(', ')}`);
  for (const p of pecas) {
    const no = nos.get(p.id)!;
    if (no.rotation || no.scale) throw new Error(`${bey}: o nó '${p.id}' tem rotação ou escala`);
    no.translation = [0, p.dyM, 0];
  }
  return gravarGlb(glb);
}

export function instalarPronto(bey: string, saida: string): string {
  const destino = join(saida, `${bey}.glb`);
  writeFileSync(destino, glbNaPilha(bey));
  return destino;
}
