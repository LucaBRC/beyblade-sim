// claude---(testes-camadas) L2 (pesada): os glb prontos do acervo casados com a pilha e a geometria.
// L2: não roda no vitest comum (vite.config.ts exclui *.pesado.test.ts); roda por npm run testes:pesados e pelo portão. Sintéticos: modelos-prontos.test.ts.
// claude---(integra-modelos)
// Os glb feitos à mão no Blender (pipeline/modelos-prontos.ts) casados com a física: os nós raiz são as peças do
// manifesto, cada um na translação da pilha (dyM), e o fundo da malha (com os nós-filhos) no yMin da geometria da peça.
import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACERVO, FONTES, deslocamentoYMm } from '../../pipeline/fontes.ts';
import { faixaY, lerGlb, raizes } from '../../pipeline/glb.ts';
import { manifestoDoBey } from '../../pipeline/manifesto-bey.ts';
import { MODELOS_PRONTOS, glbNaPilha } from '../../pipeline/modelos-prontos.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { ausentes, describeAssets, itAssets } from './exige-assets.ts';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const MM = 1e-3;
/** Fundo da malha × yMin da geometria da física, m. Os glb do dump batem a 0,000 mm (Storm, Leone, Diablo antigo). */
const TOL_FUNDO = 0.01 * MM;
/**
 * Exceções só destas peças (regra 9 do docs/agentes/LEIA-ME.md). aproximação: a subdivisão do polimento arredonda as
 * quinas e sobe o fundo da malha visual; a física usa a malha do dump (o yMin dela assenta a pilha), então o sim não
 * enxerga a diferença, que só aparece como uma fresta visual desse tamanho embaixo da peça.
 */
const TOL_FUNDO_PECA: Record<string, number> = {
  'mw-cosmic': 0.46 * MM, // aproximação: medido 0,453 mm (mw-cosmic-frame −1,082 contra −1,534 da MW_Cosmic_m)
  'cw-pegasus-iii': 0.04 * MM, // aproximação: medido 0,032 mm (0,053 contra 0,021 da CW_Pegasis3)
  // claude---(integra-stl) o Diablo do STL do dono (glb e física das mesmas malhas) não precisa mais de exceção
  // claude---(testes-invariantes) as exceções que eram por `bey/peça` (tolerancias-assets.ts) são da peça: a fresta vem da origem da peça no dump (0,03 mm
  // acima do fundo), a mesma em todo bey que a usa; um bey novo com uma delas não edita o teste. aproximação: a fresta é só visual, a física assenta pelo
  // yMin da geometria
  'tr-105': 0.03 * MM, 'mw-storm': 0.03 * MM, // medidos 0,028 e 0,029 mm
  'tr-100': 0.035 * MM, 'bo-hf': 0.02 * MM, // medidos 0,029 e 0,017 mm
  'tr-145': 0.035 * MM, 'tr-230': 0.035 * MM, 'tr-ad145': 0.035 * MM, // medidos 0,032, 0,033 e 0,033 mm
  'fo-pegasus-iii': 0.03 * MM, 'fo-l-drago': 0.03 * MM, // medidos 0,027 e 0,027 mm (a face do dump traz a origem 0,03 mm acima do fundo)
};

for (const [bey, rel] of Object.entries(MODELOS_PRONTOS)) {
  describeAssets(`glb pronto: ${bey}`, ausentes(join(ACERVO, rel)), () => {
    it('nós raiz = peças do manifesto, na translação da pilha e com o fundo no yMin da física', async () => {
      const dados = await carregarDadosNode();
      const { json } = lerGlb(glbNaPilha(bey));
      const nos = raizes(json);
      const pecas = manifestoDoBey(bey).pecas;
      expect([...nos.keys()].sort()).toEqual(pecas.map((p) => p.id).sort());
      for (const p of pecas) {
        const no = nos.get(p.id)!;
        // claude---(integra-assets) sem a translação do baseNoZero (do OBJ cru)
        expect(no.translation).toEqual([0, p.dyM - deslocamentoYMm(FONTES.find((f) => f.id === p.id)!) / 1000, 0]);
        const [y0] = faixaY(json, no);
        const tol = TOL_FUNDO_PECA[p.id] ?? TOL_FUNDO; // claude---(integra-assets) claude---(testes-invariantes) por peça
        expect(Math.abs(y0 - dados.geometrias.get(p.id)!.yMin), `${bey} ${p.id}`).toBeLessThanOrEqual(tol);
      }
    });

    const instalado = join(RAIZ, 'public/modelos', `${bey}.glb`);
    itAssets('o glb instalado em public/modelos está em dia com a pilha', ausentes(instalado), () => {
      expect(readFileSync(instalado).equals(glbNaPilha(bey))).toBe(true);
    });
  });
}
