// claude---(assets-l1a)
// Peças da leva 1A dos assets do dono (Evil Befall, Grand Cetus, Fang Leone): as peças separadas do STL montado, em cascas cruas
// (acervo/modelagem/assets-l1a/separar.py; mm, Y para cima, eixo em x = z = 0, fundo em y = 0). Cada uma é a cópia exata de um
// componente do dump 3DS (identificar.py); o jogo fecha pelo número de enrolamento, como no dump.
import type { Fonte } from './fontes.ts';

const peca = (id: string, bey: string, material: string): Fonte => ({ id, origem: `modelagem/fisica/${bey}/${id}--${material}.stl` });

export const FONTES_L1A: readonly Fonte[] = [
  // Evil Befall UW145EWD
  peca('fo-befall', 'evil-befall-uw145ewd', 'plastico'),
  peca('cw-befall', 'evil-befall-uw145ewd', 'plastico'),
  peca('mw-evil', 'evil-befall-uw145ewd', 'metal'),
  peca('tr-uw145', 'evil-befall-uw145ewd', 'plastico'),
  peca('bo-ewd', 'evil-befall-uw145ewd', 'plastico'),
  // Grand Cetus WD145RS (na ponta RS a borracha é o cone do ápice, 56 triângulos)
  peca('fo-cetus', 'grand-cetus-wd145rs', 'plastico'),
  peca('cw-cetus', 'grand-cetus-wd145rs', 'plastico'),
  peca('mw-grand', 'grand-cetus-wd145rs', 'metal'),
  peca('tr-wd145', 'grand-cetus-wd145rs', 'plastico'),
  peca('bo-rs', 'grand-cetus-wd145rs', 'borracha'),
  // Fang Leone 130W2D (a roda 4D é uma malha só: frame + core)
  peca('fo-leone-ii', 'fang-leone-130w2d', 'plastico'),
  peca('cw-leone-ii', 'fang-leone-130w2d', 'plastico'),
  peca('mw-fang', 'fang-leone-130w2d', 'metal'),
  peca('tr-130', 'fang-leone-130w2d', 'plastico'),
  peca('bo-w2d', 'fang-leone-130w2d', 'plastico'),
];
