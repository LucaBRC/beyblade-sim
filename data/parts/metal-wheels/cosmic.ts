// claude---(sistema-4d)
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';

export default metalWheel({
  id: 'cosmic',
  nome: '4D Fusion Wheel Cosmic (Big Bang)',
  // roda 4D de 3 partes: PC Frame 2,50 g, Metal Frame 25,48 g e Core 13,81 g (Fandom e Beywiki); a malha MW_Cosmic_m
  // é uma só (metal e PC Frame juntos), então os 4 modos da roda (Smash, Upper, Omni-Directional, Barrage) ficam de fora
  massa: g(41.8, fonte('fandom', 'Fusion Wheel - Cosmic: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Cosmic',
    'Beywiki dá 41,83 g (Big_Bang_Pegasis_F:D); lido da cópia local do wikitext (D:\\searchbeyblade\\lote-3)')),
  geometria: 'mw-cosmic',
});
