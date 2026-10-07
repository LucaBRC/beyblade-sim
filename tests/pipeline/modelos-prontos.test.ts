// claude---(integra-modelos)
// Os glb feitos à mão no Blender (pipeline/modelos-prontos.ts) casados com a física: os nós raiz são as peças do
// manifesto, cada um na translação da pilha (dyM), e o fundo da malha (com os nós-filhos) no yMin da geometria da peça.
import { describe, it, expect } from 'vitest';
import { gravarGlb, lerGlb } from '../../pipeline/glb.ts';

describe('glb: leitura e escrita', () => {
  it('regravar sem mudança devolve os mesmos chunks (JSON e BIN), alinhados a 4 bytes', () => {
    const b = Buffer.from(gravarGlb({ json: { scenes: [{ nodes: [0] }], nodes: [{ name: 'a' }], meshes: [], accessors: [] }, bin: Buffer.from([1, 2, 3]) }));
    expect(b.length % 4).toBe(0);
    const g = lerGlb(b);
    expect(g.json.nodes[0]!.name).toBe('a');
    expect([...g.bin!]).toEqual([1, 2, 3, 0]);
    expect(gravarGlb(g).equals(b)).toBe(true);
  });
});
