// claude---(integra-modelos)
// Beys com o glb feito à mão no Blender (acervo/modelagem): o `npm run pipeline:modelos` instala estes em vez de montar a
// partir do dump. Os nós raiz têm o id das peças (o do manifesto); a instalação só põe a translação de cada um na pilha da
// física (manifesto-bey.ts), sem tocar em malha, material ou textura. Nó-filho (mw-cosmic-frame...) vai junto com o pai.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from './fontes.ts';
import { gravarGlb, lerGlb, raizes } from './glb.ts';
import { manifestoDoBey } from './manifesto-bey.ts';

/** id do bey → glb no acervo (relativo a ele). */
export const MODELOS_PRONTOS: Readonly<Record<string, string>> = {
  'diablo-nemesis-x-d': 'modelagem/polidos/diablo-nemesis-x-d.glb',
  'big-bang-pegasis-f-d': 'modelagem/polidos/big-bang-pegasis-f-d.glb',
  'sol-blaze-v145as': 'modelagem/sol-blaze/sol-blaze-v145as.glb',
};

/** O glb pronto com x = z = 0 e y = dyM em cada nó raiz; erro se os nós raiz não forem as peças do manifesto. */
export function glbNaPilha(bey: string): Buffer {
  const rel = MODELOS_PRONTOS[bey];
  if (!rel) throw new Error(`${bey}: sem glb pronto em MODELOS_PRONTOS`);
  const glb = lerGlb(readFileSync(join(ACERVO, rel)));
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
