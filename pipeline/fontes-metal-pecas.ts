// claude---(metal-pecas)
// As 6 peças de revolução da saga Metal que faltavam (pontas BS, MB, RB; tracks DF105, CH120, GB145): o STL de física que
// `pipeline/revolucao/gerar_metal_pecas.py` grava (perfil 2D -> sólido; mm, Y para cima, fundo em y = 0, eixo em x = z = 0), lido cru.
import type { Fonte } from './fontes.ts';

const stl = (id: string, material: string): Fonte => ({ id, origem: `modelagem/fisica/metal-pecas/${id}--${material}.stl` });

export const FONTES_METAL_PECAS: readonly Fonte[] = [
  stl('bo-bs', 'plastico'), stl('bo-mb', 'plastico-e-metal'), stl('bo-rb', 'plastico-e-borracha'),
  stl('tr-df105', 'plastico'), stl('tr-ch120', 'plastico'), stl('tr-gb145', 'plastico'),
];
