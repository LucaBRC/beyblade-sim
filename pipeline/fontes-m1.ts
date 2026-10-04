// claude---(integra-assets)
// Peças novas dos 4 primeiros beys do pedido de integração dos assets do dono (acervo/modelagem/<bey>/ficha.json): Storm Pegasus 105RF v2,
// Lightning L-Drago 100HF, Kreis Cygnus 145WD e Flash Sagittario 230WD. STL de física por peça (mm, Y para cima, eixo em x = z = 0, fundo em y = 0).
// A roda 4D (Kreis, Flash) é a união frame + core na pose de fábrica; a Lightning, a pose Upper da ring. Track, ponta e roda que o dump já tem
// (tr-105, mw-storm, tr-100, bo-hf, tr-145, bo-wd, tr-230) são as do jogo.
import type { Fonte } from './fontes.ts';

const stl = (id: string, bey: string, arquivo: string): Fonte => ({ id, origem: `modelagem/fisica/${bey}/${arquivo}.stl` });

export const FONTES_M1: readonly Fonte[] = [
  stl('fo-pegasus-v2', 'storm-pegasus-105rf-v2', 'fo-pegasus-v2--plastico'),
  stl('cw-pegasus-i', 'storm-pegasus-105rf-v2', 'cw-pegasus-i--pc'),
  stl('bo-rf-v2', 'storm-pegasus-105rf-v2', 'bo-rf-v2-completa--plastico-e-borracha'),
  stl('fo-l-drago-i', 'lightning-l-drago-100hf', 'fo-l-drago-i--plastico'),
  stl('cw-l-drago-i', 'lightning-l-drago-100hf', 'cw-l-drago-i--pc--upper'),
  stl('mw-lightning', 'lightning-l-drago-100hf', 'mw-lightning--metal'),
  stl('fo-cygnus', 'kreis-cygnus-145wd', 'fo-cygnus--plastico'),
  stl('cw-cygnus', 'kreis-cygnus-145wd', 'cw-cygnus--pc'),
  stl('mw-kreis', 'kreis-cygnus-145wd', 'mw-kreis--defesa--metal'),
  stl('mw-kreis-ataque', 'kreis-cygnus-145wd', 'mw-kreis--ataque--metal'), // claude---(modos-assets) frame virado, modo Ataque
  stl('fo-sagittario-ii', 'flash-sagittario-230wd', 'fo-sagittario-ii--plastico'),
  stl('cw-sagittario-ii', 'flash-sagittario-230wd', 'cw-sagittario-ii--pc'),
  stl('mw-flash', 'flash-sagittario-230wd', 'mw-flash--stamina--metal'),
  stl('mw-flash-ataque', 'flash-sagittario-230wd', 'mw-flash--ataque--metal'), // claude---(modos-assets) frame girado 90°, modo Ataque
];
