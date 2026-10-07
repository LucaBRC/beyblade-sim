// claude---(testes-camadas) O inventário das geometrias (só a tabela de fontes × massas, sem ler malha): camada comum.
// As medidas sobre as malhas do acervo estão no geometrias.pesado.test.ts (L2); o nome do grupo é o de sempre, para a contagem dos testes.
import { describe, it, expect } from 'vitest';
import { FONTES } from '../../pipeline/fontes.ts';
import { MASSA_G } from './massa-g.ts';

describe('geometrias geradas a partir do acervo', () => {
  // claude---(juntar-6) claude---(leva-dump-combos) claude---(beys-lote-a) claude---(beys-lote-b) claude---(sistema-4d) claude---(integra-modelos)
  // claude---(integra-stl) claude---(assets-l1a) claude---(modos-assets)
  it('a lista cobre as 299 peças com massa conhecida', () => {
    expect(FONTES.map((f) => f.id).sort()).toEqual(Object.keys(MASSA_G).sort());
  });
});
