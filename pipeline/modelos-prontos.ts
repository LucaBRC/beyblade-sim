// claude---(integra-modelos)
// Beys com o glb feito à mão no Blender (acervo/modelagem): o `npm run pipeline:modelos` instala estes em vez de montar a
// partir do dump. Os nós raiz têm o id das peças (o do manifesto); a instalação só põe a translação de cada um na pilha da
// física (manifesto-bey.ts), sem tocar em malha, material ou textura. Nó-filho (mw-cosmic-frame...) vai junto com o pai.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO, FONTES, deslocamentoYMm } from './fontes.ts';
import { faixaY, gravarGlb, lerGlb, raizes } from './glb.ts'; // claude---(integra-stl) faixaY
import type { Gltf } from './glb.ts';
import { manifestoDoBey } from './manifesto-bey.ts';
import { NOS_AGRUPADOS, agrupar } from './nos-agrupados.ts'; // claude---(integra-assets)
import { MODELOS_PRONTOS_V2B } from './modelos-prontos-v2b.ts'; // claude---(leva-v2-b)
import { MODELOS_V2A } from './modelos-prontos-v2a.ts'; // claude---(leva-v2-a)
import { MODELOS_UML_DRAGO } from './modelos-prontos-uml-drago.ts'; // claude---(uml-drago)

/** id do bey → glb no acervo (relativo a ele). */
export const MODELOS_PRONTOS: Readonly<Record<string, string>> = {
  'diablo-nemesis-x-d': 'modelagem/diablo-stl/diablo-nemesis-x-d.glb', // claude---(integra-stl) o do STL do dono
  'big-bang-pegasis-f-d': 'modelagem/polidos/big-bang-pegasis-f-d.glb',
  'sol-blaze-v145as': 'modelagem/sol-blaze/sol-blaze-v145as.glb',
  'l-drago-destroy-f-s': 'modelagem/l-drago-destroy/l-drago-destroy-f-s.glb', // claude---(integra-stl) o modo Ataque
  // claude---(assets-l1a) peças separadas do STL do dono, pintadas pelas fotos
  'evil-befall-uw145ewd': 'modelagem/evil-befall-uw145ewd/evil-befall-uw145ewd.glb',
  'grand-cetus-wd145rs': 'modelagem/grand-cetus-wd145rs/grand-cetus-wd145rs.glb', // claude---(assets-l1a)
  'fang-leone-130w2d': 'modelagem/fang-leone-130w2d/fang-leone-130w2d.glb', // claude---(assets-l1a)
  // claude---(integra-assets) M1: glb pintados do acervo (acervo/modelagem/<bey>/<bey>.glb), a pose de fábrica de cada um
  'storm-pegasus-105rf-v2': 'modelagem/storm-pegasus-105rf-v2/storm-pegasus-105rf-v2.glb',
  'lightning-l-drago-100hf': 'modelagem/lightning-l-drago-100hf/lightning-l-drago-100hf.glb',
  'kreis-cygnus-145wd': 'modelagem/kreis-cygnus-145wd/kreis-cygnus-145wd.glb',
  'flash-sagittario-230wd': 'modelagem/flash-sagittario-230wd/flash-sagittario-230wd.glb',
  'beat-lynx-th170wd': 'modelagem/beat-lynx-th170wd/beat-lynx-th170wd.glb',
  'twisted-tempo-145wd': 'modelagem/twisted-tempo-145wd/twisted-tempo-145wd.glb',
  'blitz-striker-100rsf': 'modelagem/blitz-striker-100rsf/blitz-striker-100rsf.glb',
  'proto-nemesis-ad145d': 'modelagem/proto-nemesis-ad145d/proto-nemesis-ad145d.glb',
  'phantom-orion-b-d': 'modelagem/phantom-orion-b-d/phantom-orion-b-d.glb',
  'variares-d-d': 'modelagem/variares-d-d/variares-d-d.glb',
  'duo-uranus-230wd': 'modelagem/duo-uranus-230wd/duo-uranus-230wd.glb',
  'fusion-hades-ad145swd': 'modelagem/fusion-hades-ad145swd/fusion-hades-ad145swd.glb',
  'death-quetzalcoatl-125rdf': 'modelagem/death-quetzalcoatl-125rdf/death-quetzalcoatl-125rdf.glb',
  'omega-dragonis-85xf': 'modelagem/omega-dragonis-85xf/omega-dragonis-85xf.glb',
  'mercury-anubis-85xf': 'modelagem/mercury-anubis-85xf/mercury-anubis-85xf.glb',
  'wing-pegasis-90wf': 'modelagem/wing-pegasis-90wf/wing-pegasis-90wf.glb',
  // claude---(leva-rex-serpent) o modelo do Codex, pintado pelas fotos do dono
  'poison-serpent-sw145sd': 'modelagem/poison-serpent-sw145sd/poison-serpent-sw145sd.glb',
  ...MODELOS_PRONTOS_V2B, // claude---(leva-v2-b)
  ...MODELOS_V2A, // claude---(leva-v2-a)
  ...MODELOS_UML_DRAGO, // claude---(uml-drago)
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

/** claude---(integra-assets) A translação em y (mm) do `baseNoZero` da peça (0 sem a marca), que o manifesto soma ao dyM para o OBJ cru do Blender. */
const deslocadoMm = (peca: string): number => { const f = FONTES.find((x) => x.id === peca); return f ? deslocamentoYMm(f) : 0; };

/** O glb pronto com x = z = 0 e y = dyM em cada nó raiz; erro se os nós raiz não forem as peças do manifesto. */
export function glbNaPilha(bey: string, rel = MODELOS_PRONTOS[bey]): Buffer { // claude---(modos-malhas) `rel`: o glb de um modo (modelos-modos.ts)
  if (!rel) throw new Error(`${bey}: sem glb pronto em MODELOS_PRONTOS`);
  const glb = lerGlb(readFileSync(join(ACERVO, rel)));
  if (NOS_DESMONTADOS[bey]) desmontar(glb.json, NOS_DESMONTADOS[bey]); // claude---(integra-stl)
  if (NOS_AGRUPADOS[bey]) agrupar(glb.json, NOS_AGRUPADOS[bey]); // claude---(integra-assets)
  const nos = raizes(glb.json);
  const pecas = manifestoDoBey(bey).pecas;
  const esperado = pecas.map((p) => p.id).sort(), achado = [...nos.keys()].sort();
  if (esperado.join() !== achado.join()) throw new Error(`${bey}: nós raiz ${achado.join(', ')} ≠ peças ${esperado.join(', ')}`);
  for (const p of pecas) {
    const no = nos.get(p.id)!;
    if (no.rotation || no.scale) throw new Error(`${bey}: o nó '${p.id}' tem rotação ou escala`);
    // claude---(integra-assets) o glb pronto já tem o fundo da malha em 0: sem a translação do baseNoZero (ela é do OBJ cru)
    no.translation = [0, p.dyM - deslocadoMm(p.id) / 1000, 0];
  }
  return gravarGlb(glb);
}

export function instalarPronto(bey: string, saida: string): string {
  const destino = join(saida, `${bey}.glb`);
  writeFileSync(destino, glbNaPilha(bey));
  return destino;
}
