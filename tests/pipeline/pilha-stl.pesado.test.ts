// claude---(testes-camadas) L2 (pesada): pilha-stl do acervo. Roda por npm run testes:pesados e pelo portão, não no vitest comum.
// claude---(pilha-assento)
// A pilha contra os STL do bey montado (ericgallant24, thingiverse 6543894): a altura total do bey (fundo da ponta ao
// topo da peça mais alta) bate com a altura da caixa do STL. Limite: 1 célula do perfil (0,25 mm), a resolução do assento.
// O Rock Leone fica de fora do limite: o hR dele é faixa (o STL "dá 14,5; o 145 sugere ~17") e erra +0,60 mm; só relata.
import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from '../../pipeline/fontes.ts';
import { lerStl, limites } from '../../pipeline/malha.ts';
import { PASSO_PERFIL_MM } from '../../src/core/assento.ts';
import { geometriasDoBey, pilhaDoBey } from '../../src/content/pilha-bey.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { ausentes, describeAssets, itAssets } from './exige-assets.ts';

const PASTA = join(ACERVO, 'malhas-imprimiveis/thingiverse-6543894-metal-fight-beyblades');
const STL = { 'storm-pegasus-105rf': 'Storm_Pegasus', 'flame-libra-t125es': 'Flame_Libra', 'rock-leone-145wb': 'Rock_Leone' } as const;

describeAssets('pilha × STL do bey montado', ausentes(PASTA), () => {
  it('altura total: Storm e Libra a ≤ 0,25 mm do STL (Leone só relatado)', async () => {
    const dados = await carregarDadosNode();
    const erros: Record<string, number> = {};
    for (const [id, nome] of Object.entries(STL)) {
      const l = limites(lerStl(readFileSync(join(PASTA, `${nome}.STL`))).triangulos);
      const { geos } = geometriasDoBey(id, dados);
      const dy = pilhaDoBey(id, dados);
      const topo = Math.max(...(Object.keys(dy) as (keyof typeof dy)[]).map((c) => geos[c]!.yMax + dy[c]!)) * 1000; // claude---(sistema-4d) track opcional
      erros[id] = topo - (l.max[1] - l.min[1]);
      console.log(`${id}: altura ${topo.toFixed(2)} mm, STL ${(l.max[1] - l.min[1]).toFixed(3)} mm, erro ${erros[id]!.toFixed(2)} mm`);
    }
    expect(Math.abs(erros['storm-pegasus-105rf']!)).toBeLessThanOrEqual(PASSO_PERFIL_MM);
    expect(Math.abs(erros['flame-libra-t125es']!)).toBeLessThanOrEqual(PASSO_PERFIL_MM);
  });
});
