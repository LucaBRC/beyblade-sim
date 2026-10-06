// claude---(integra-assets)
// Nós do glb pronto (acervo/modelagem) que a física trata como uma peça só, ou como outra peça que o pai: a ponta RDF do Death Quetzalcoatl vem em dois
// nós raiz (plástico e borracha), e a roda do Variares em frame, detalhes e PC Frame debaixo de um nó (a física tem o frame na roda e o PC Frame na clear
// wheel).
import { faixaY } from './glb.ts';
import type { Gltf } from './glb.ts';

/** bey → peça (id da geometria) → nomes dos nós do glb (em qualquer profundidade) que formam a peça. */
export const NOS_AGRUPADOS: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> = {
  'death-quetzalcoatl-125rdf': { 'bo-rdf': ['bo-rdf', 'bo-rdf-borracha'] },
  'variares-d-d': { 'mw-variares-frame': ['mw-variares-frame', 'mw-variares-detalhes'], 'cw-variares-pc': ['mw-variares-pc'] },
};

/**
 * Cada grupo vira um nó raiz com o id da peça, com o fundo da malha dele em 0: os membros saem do pai (ou da cena) e levam a posição que tinham no glb
 * (y absoluto) menos a do fundo mais baixo do grupo; o instalador põe depois o dyM da pilha na translação do nó. O pai que fica vazio sai da cena.
 */
export function agrupar(j: Gltf, mapa: Readonly<Record<string, readonly string[]>>): void {
  const cena = j.scenes[j.scene ?? 0]!;
  const paiDe = (i: number): number => j.nodes.findIndex((n) => n.children?.includes(i));
  const yAbs = (i: number): number => (j.nodes[i]!.translation?.[1] ?? 0) + (paiDe(i) >= 0 ? yAbs(paiDe(i)) : 0);
  for (const [peca, nomes] of Object.entries(mapa)) {
    const idx = nomes.map((nome) => {
      const i = j.nodes.findIndex((n) => n.name === nome);
      if (i < 0) throw new Error(`glb: sem o nó '${nome}'`);
      return i;
    });
    const fundo = Math.min(...idx.map((i) => yAbs(i) + faixaY(j, j.nodes[i]!)[0]));
    const posicoes = idx.map((i) => yAbs(i) - fundo);
    idx.forEach((i, k) => {
      const p = paiDe(i);
      if (p >= 0) {
        j.nodes[p]!.children = j.nodes[p]!.children!.filter((c) => c !== i);
        if (j.nodes[p]!.children!.length === 0 && j.nodes[p]!.mesh === undefined) cena.nodes = cena.nodes.filter((r) => r !== p);
      } else cena.nodes = cena.nodes.filter((r) => r !== i);
      j.nodes[i]!.translation = [0, posicoes[k]!, 0];
    });
    j.nodes.push({ name: peca, children: idx, translation: [0, fundo, 0] });
    cena.nodes.push(j.nodes.length - 1);
  }
}
